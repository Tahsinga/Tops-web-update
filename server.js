const express = require('express');
const fs = require('fs-extra');
const path = require('path');
const multer = require('multer');
const auth = require('./auth');

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(express.json({ limit: '15mb' }));

app.use((req, res, next) => {
  res.set({ 'X-Content-Type-Options': 'nosniff', 'X-Frame-Options': 'SAMEORIGIN' });
  next();
});

// Admin login
app.get('/api/session', (req, res) => res.set('Cache-Control', 'no-store').json({ admin: auth.isAdmin(req) }));
app.use((req, res, next) => {
  if (req.method === 'GET' || req.method === 'HEAD') return next();
  if (!auth.sameSite(req)) return res.status(403).json({ error: 'Not allowed' });
  if (req.path === '/api/login') {
    const r = auth.login(req, req.body);
    if (r.cookie) res.set('Set-Cookie', r.cookie);
    return res.status(r.status).json({ success: r.status === 200, error: r.error });
  }
  if (req.path === '/api/logout') return res.set('Set-Cookie', auth.logoutCookie(req)).json({ success: true });
  // Every other change needs an admin
  if (!auth.isAdmin(req)) return res.status(401).json({ error: 'Please log in' });
  next();
});

// Serve the pages and /static only
app.use((req, res, next) => {
  if (req.path.startsWith('/api/')) return next();
  const file = auth.publicFile(req.path);
  if (!file) return res.status(404).send('Not found');
  res.sendFile(path.relative(__dirname, file), { root: __dirname }, err => { if (err && !res.headersSent) res.status(404).send('Not found'); });
});

// Ensure data directory exists
const dataDir = path.join(__dirname, 'data');
fs.ensureDirSync(dataDir);

// Storage for uploaded images
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const uploadDir = path.join(__dirname, 'static', 'uploads');
    fs.ensureDirSync(uploadDir);
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + Math.round(Math.random() * 1E9) + path.extname(file.originalname);
    cb(null, uniqueName);
  }
});

const upload = multer({ storage, limits: { fileSize: 15e6 }, fileFilter: (req, file, cb) => cb(null, auth.IMAGE.test(path.extname(file.originalname))) });

// Routes

// Get all content
app.get('/api/content', (req, res) => {
  try {
    const contentFile = path.join(dataDir, 'content.json');
    if (fs.existsSync(contentFile)) {
      const content = fs.readFileSync(contentFile, 'utf8');
      res.json(JSON.parse(content));
    } else {
      res.json({ text: {}, images: {} });
    }
  } catch (error) {
    console.error('Error reading content:', error);
    res.status(500).json({ error: 'Failed to read content' });
  }
});

// Save text content
app.post('/api/content/text', (req, res) => {
  try {
    const { id, content } = req.body;
    const contentFile = path.join(dataDir, 'content.json');

    let data = { text: {}, images: {} };
    if (fs.existsSync(contentFile)) {
      data = JSON.parse(fs.readFileSync(contentFile, 'utf8'));
    }

    data.text[id] = content;
    fs.writeFileSync(contentFile, JSON.stringify(data, null, 2));

    console.log(`Saved text content for ${id}`);
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving text content:', error);
    res.status(500).json({ error: 'Failed to save text content' });
  }
});

// Save image content
app.post('/api/content/image', (req, res) => {
  try {
    const { id, imageData } = req.body;
    const contentFile = path.join(dataDir, 'content.json');

    let data = { text: {}, images: {} };
    if (fs.existsSync(contentFile)) {
      data = JSON.parse(fs.readFileSync(contentFile, 'utf8'));
    }

    data.images[id] = imageData;
    fs.writeFileSync(contentFile, JSON.stringify(data, null, 2));

    console.log(`Saved image content for ${id}`);
    res.json({ success: true });
  } catch (error) {
    console.error('Error saving image content:', error);
    res.status(500).json({ error: 'Failed to save image content' });
  }
});

// Upload image file
app.post('/api/upload', upload.single('image'), (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }

    const imageUrl = `/static/uploads/${req.file.filename}`;
    console.log(`Uploaded image: ${imageUrl}`);
    res.json({ success: true, imageUrl });
  } catch (error) {
    console.error('Error uploading image:', error);
    res.status(500).json({ error: 'Failed to upload image' });
  }
});

// Reset all content
app.post('/api/reset', (req, res) => {
  try {
    const contentFile = path.join(dataDir, 'content.json');
    const uploadDir = path.join(__dirname, 'static', 'uploads');

    // Clear content data
    fs.writeFileSync(contentFile, JSON.stringify({ text: {}, images: {} }, null, 2));

    // Clear uploaded images
    if (fs.existsSync(uploadDir)) {
      fs.emptyDirSync(uploadDir);
    }

    console.log('All content reset');
    res.json({ success: true });
  } catch (error) {
    console.error('Error resetting content:', error);
    res.status(500).json({ error: 'Failed to reset content' });
  }
});

app.listen(PORT, () => {
  console.log(`Tops Systems CMS server running on port ${PORT}`);
  console.log(`Access your website at: http://localhost:${PORT}`);
});