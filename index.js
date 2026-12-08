const http = require('http');
const fs = require('fs');
const path = require('path');
const auth = require('./auth');

const PORT = process.env.PORT || 3000;
const ROOT_DIR = __dirname;
const CONTENT_FILE = path.join(ROOT_DIR, 'data', 'saved_content.json');

// Ensure data directory exists
if (!fs.existsSync(path.join(ROOT_DIR, 'data'))) {
	fs.mkdirSync(path.join(ROOT_DIR, 'data'), { recursive: true });
}

// Helper to read saved content
function getSavedContent() {
	try {
		if (fs.existsSync(CONTENT_FILE)) {
			return JSON.parse(fs.readFileSync(CONTENT_FILE, 'utf8'));
		}
	} catch (e) {
		console.error('Error reading saved content:', e);
	}
	return {};
}

// Helper to save content
function saveSavedContent(data) {
	try {
		fs.writeFileSync(CONTENT_FILE, JSON.stringify(data, null, 2), 'utf8');
		return true;
	} catch (e) {
		console.error('Error saving content:', e);
		return false;
	}
}

// Helper to parse request body
function parseBody(req, limit, callback) {
	const chunks = [];
	let size = 0;
	req.on('data', chunk => {
		size += chunk.length;
		if (size > limit) req.destroy();
		else chunks.push(chunk);
	});
	req.on('end', () => {
		let data = null;
		try { data = JSON.parse(Buffer.concat(chunks).toString()); } catch (e) { /* not JSON */ }
		callback(data);
	});
}

function sendJson(res, status, data, headers) {
	res.writeHead(status, Object.assign({ 'Content-Type': 'application/json', 'Cache-Control': 'no-store' }, headers));
	res.end(JSON.stringify(data));
}

const server = http.createServer((req, res) => {
	const pathname = req.url.split('?')[0];

	res.setHeader('X-Content-Type-Options', 'nosniff');
	res.setHeader('X-Frame-Options', 'SAMEORIGIN');

	// Admin login
	if (pathname === '/api/session' && req.method === 'GET') return sendJson(res, 200, { admin: auth.isAdmin(req) });
	if (req.method === 'POST') {
		if (!auth.sameSite(req)) return sendJson(res, 403, { success: false, error: 'Not allowed' });
		if (pathname === '/api/login') {
			return parseBody(req, 1e4, (data) => {
				const r = auth.login(req, data);
				sendJson(res, r.status, { success: r.status === 200, error: r.error }, r.cookie && { 'Set-Cookie': r.cookie });
			});
		}
		if (pathname === '/api/logout') return sendJson(res, 200, { success: true }, { 'Set-Cookie': auth.logoutCookie(req) });
		// Every other change needs an admin
		if (!auth.isAdmin(req)) return sendJson(res, 401, { success: false, error: 'Please log in' });
	}

	// API: Get saved content (return both flat mapping and `text` for backwards compatibility)
	if (pathname === '/api/content' && req.method === 'GET') {
		const saved = getSavedContent();
		// respond with flat keys and a `text` object for older clients
		const resp = Object.assign({}, saved, { text: saved });
		res.writeHead(200, { 'Content-Type': 'application/json' });
		res.end(JSON.stringify(resp));
		return;
	}

	// API: Save content text
	if (pathname === '/api/content/text' && req.method === 'POST') {
		parseBody(req, 15e6, (data) => {
			if (data && data.id && data.content !== undefined) {
				const saved = getSavedContent();
				saved[data.id] = data.content;
				const success = saveSavedContent(saved);
				res.writeHead(200, { 'Content-Type': 'application/json' });
				res.end(JSON.stringify({ success }));
			} else {
				res.writeHead(400, { 'Content-Type': 'application/json' });
				res.end(JSON.stringify({ success: false, error: 'Invalid data' }));
			}
		});
		return;
	}

	// API: Reset all changes
	if (pathname === '/api/reset' && req.method === 'POST') {
		try {
			if (fs.existsSync(CONTENT_FILE)) {
				fs.unlinkSync(CONTENT_FILE);
			}
			res.writeHead(200, { 'Content-Type': 'application/json' });
			res.end(JSON.stringify({ success: true }));
		} catch (e) {
			res.writeHead(500, { 'Content-Type': 'application/json' });
			res.end(JSON.stringify({ success: false, error: e.message }));
		}
		return;
	}

	// API: Upload file
	if (pathname === '/api/upload' && req.method === 'POST') {
		const uploadDir = path.join(ROOT_DIR, 'static', 'uploads');
		if (!fs.existsSync(uploadDir)) {
			fs.mkdirSync(uploadDir, { recursive: true });
		}
		
		const name = (req.headers['content-disposition'] || '').match(/filename="([^"]+)"/);
		const ext = name ? path.extname(name[1]).toLowerCase() : '';
		if (!auth.IMAGE.test(ext)) return sendJson(res, 400, { success: false, error: 'Only photos can be uploaded' });
		if (!(Number(req.headers['content-length']) <= 15e6)) return sendJson(res, 413, { success: false, error: 'Photo is too large' });

		const filename = `upload_${Date.now()}_${Math.random().toString(36).slice(2, 11)}${ext}`;
		const stream = fs.createWriteStream(path.join(uploadDir, filename));

		req.pipe(stream);
		stream.on('finish', () => {
			res.writeHead(200, { 'Content-Type': 'application/json' });
			res.end(JSON.stringify({ success: true, url: `/static/uploads/${filename}` }));
		});
		stream.on('error', (err) => {
			console.error('Stream error:', err);
			res.writeHead(500, { 'Content-Type': 'application/json' });
			res.end(JSON.stringify({ success: false, error: err.message }));
		});
		return;
	}

	// Static file serving
	const filePath = auth.publicFile(pathname);
	if (!filePath) {
		res.writeHead(404, { 'Content-Type': 'text/plain' });
		res.end('Not found');
		return;
	}

	// Check if file exists
	fs.stat(filePath, (err, stats) => {
		if (err || !stats.isFile()) {
			res.writeHead(404, { 'Content-Type': 'text/plain' });
			res.end('Not found');
			return;
		}

		// Determine content type
		const ext = path.extname(filePath).toLowerCase();
		const contentTypes = {
			'.html': 'text/html; charset=utf-8',
			'.css': 'text/css',
			'.js': 'application/javascript',
			'.json': 'application/json',
			'.png': 'image/png',
			'.jpg': 'image/jpeg',
			'.jpeg': 'image/jpeg',
			'.gif': 'image/gif',
			'.svg': 'image/svg+xml',
			'.webp': 'image/webp',
			'.ico': 'image/x-icon',
			'.txt': 'text/plain',
			'.xml': 'application/xml',
			'.woff': 'font/woff',
			'.woff2': 'font/woff2',
			'.ttf': 'font/ttf',
			'.otf': 'font/otf'
		};
		const contentType = contentTypes[ext] || 'application/octet-stream';

		res.writeHead(200, { 'Content-Type': contentType });
		fs.createReadStream(filePath).pipe(res);
	});
});

server.listen(PORT, () => {
	console.log(`Server running on port ${PORT}`);
});
