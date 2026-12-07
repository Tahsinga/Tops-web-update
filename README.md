# Tops Systems Website with CMS

A professional website for Tops Systems with a built-in Content Management System (CMS) that allows admin users to edit content that is visible to all visitors.

## Features

- **Admin Login**: Secure admin access with username/password
- **Live Content Editing**: Edit text and images directly on the website
- **Multi-User Support**: Changes are visible to all website visitors
- **Image Upload**: Upload new images that are stored on the server
- **Content Persistence**: All changes are saved to the server and persist across sessions
- **Reset Functionality**: Admin can reset all changes to restore original content

## Setup Instructions

### 1. Install Node.js Dependencies

```bash
npm install
```

### 2. Start the Server

```bash
npm start
```

For development with auto-restart:
```bash
npm run dev
```

### 3. Access the Website

Open your browser and go to: `http://localhost:3001`

## Admin

Click the lock icon in the menu (or "Admin login" in the footer). Set the password first:

- **On your computer:** run `npm run set-password`
- **On your hosting:** add an environment variable `ADMIN_PASSWORD` (and `ADMIN_USERNAME` if you do not want `topssystems`), then restart

- **This page**: turn on edit mode, then click any text or photo to change it
- **Projects**: add, edit, reorder or delete projects
- **Services**: show or hide a service

The server checks the password and every change. A login lasts 12 hours, and changing the password logs everyone out.

## Changing the pages

The `.html` files are generated. Edit `pages-src/pages.js` (text, menu, footer) or `pages-src/scene.js` (home page drawing), then run `npm run build`.
Photos are in `static/images/web`, with sources in `CREDITS.txt`.

## Technical Details

- **Frontend**: HTML5, CSS3, JavaScript (ES6+)
- **Backend**: Node.js with Express.js
- **Data Storage**: JSON file-based storage in `/data/content.json`
- **Image Storage**: Uploaded images stored in `/static/uploads/`
- **API Endpoints**:
  - `GET /api/content` - Get all saved content
  - `POST /api/content/text` - Save text content
  - `POST /api/content/image` - Save image content
  - `POST /api/upload` - Upload image files
  - `POST /api/reset` - Reset all content

## File Structure

```
/
├── index.html          # Main website
├── server.js           # Backend server
├── package.json        # Node.js dependencies
├── data/               # Content storage
│   └── content.json    # Saved content data
└── static/
    ├── css/            # Stylesheets
    ├── images/         # Original images
    └── uploads/        # User-uploaded images
```

## Security Notes

- Admin credentials are hardcoded for simplicity
- In production, implement proper authentication
- Consider adding rate limiting and input validation
- The server currently allows CORS for development

## Deployment

For production deployment:

1. Set up a proper web server (nginx, Apache)
2. Use environment variables for configuration
3. Implement proper authentication
4. Add HTTPS
5. Set up proper file permissions for the data directory

## Troubleshooting

- **Changes not saving**: Check server console for error messages
- **Images not loading**: Ensure the `/static/uploads/` directory exists and is writable
- **Server not starting**: Make sure port 3001 is available
- **CORS errors**: The server includes CORS headers for development

To create a new Django app within this project:

```bash
python manage.py startapp app_name
```

Then add the app to `INSTALLED_APPS` in `camerainstallationweb/settings.py`.

### Project Structure

```
CameraInstallationWeb/
├── .venv/                          # Virtual environment
├── camerainstallationweb/          # Project configuration
│   ├── __init__.py
│   ├── asgi.py
│   ├── settings.py                 # Project settings
│   ├── urls.py                     # URL routing
│   └── wsgi.py
├── manage.py                       # Django management script
└── README.md
```

## Common Commands

- `python manage.py makemigrations` - Create migrations for model changes
- `python manage.py migrate` - Apply database migrations
- `python manage.py createsuperuser` - Create admin user
- `python manage.py shell` - Open Django shell
- `python manage.py test` - Run tests

## Next Steps

1. Create Django apps for your features
2. Define models in each app's `models.py`
3. Create views in each app's `views.py`
4. Configure URL routing
5. Create templates for your views

For more information, visit the [Django documentation](https://docs.djangoproject.com/).
