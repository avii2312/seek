# Seekho cPanel Deployment Guide

This guide covers deploying the Seekho Skill Swap Platform on cPanel hosting.

## Table of Contents
1. [Prerequisites](#prerequisites)
2. [Database Setup](#database-setup)
3. [File Upload](#file-upload)
4. [Environment Configuration](#environment-configuration)
5. [Node.js Setup](#nodejs-setup)
6. [Application Build](#application-build)
7. [Domain Configuration](#domain-configuration)
8. [Troubleshooting](#troubleshooting)

## Prerequisites

### cPanel Requirements
- **Node.js Selector** enabled (contact hosting provider)
- **MySQL Database** (included with most cPanel plans)
- **phpMyAdmin** for database import
- **File Manager** for uploads
- SSH Access (recommended for faster deployments)

### Check Node.js Version
In cPanel Terminal or SSH:
```bash
node --version
# Should be 18.x or higher
npm --version
```

## Database Setup

### Option 1: Using phpMyAdmin (Recommended)

1. **Login to cPanel** → **phpMyAdmin**

2. **Create Database**
   - Click "New" in left sidebar
   - Enter database name: `yourprefix_seekho`
   - Click "Create"

3. **Create Database User**
   - Go to "Users" tab
   - Click "Add user"
   - Username: `yourprefix_seekuser`
   - Password: Generate strong password
   - Click "Create"

4. **Grant Privileges**
   - Select the user
   - Under "Database-specific privileges", select `yourprefix_seekho`
   - Check "All privileges"
   - Click "Go"

5. **Import Database**
   - Select `yourprefix_seekho` database
   - Click "Import" tab
   - Choose file: `seekho.sql` (from your project)
   - Scroll to bottom and click "Go"

### Option 2: Using Command Line

```bash
# SSH into your server
mysql -u yourprefix_seekuser -p yourprefix_seekho < seekho.sql
```

## File Upload

### Using File Manager

1. **Login to cPanel** → **File Manager**
2. Navigate to your domain's document root (usually `public_html/`)
3. Create a folder for the app (e.g., `seekho`)
4. **Upload files**:
   - Click "Upload"
   - Select all files from your Next.js build output
   - Make sure to upload `.env` file

### Using FTP/SFTP

```bash
# Using SCP (if SSH available)
scp -r build/* user@domain.com:~/public_html/seekho/

# Using FTP
ftp domain.com
# Upload files to /public_html/seekho/
```

### Required Files for cPanel
```
public_html/seekho/
├── .env                    # Environment variables
├── package.json
├── server.js              # Custom server (for Node.js)
├── .next/                 # Next.js build output
├── prisma/
│   └── schema.prisma
└── public/
    ├── logo.svg
    └── seekho.png
```

## Environment Configuration

Create `.env` file in your app directory:

```env
# Database (use same credentials from Step 2)
DATABASE_URL="mysql://yourprefix_seekuser:password@localhost/yourprefix_seekho"

# Auth Secrets (generate random strings)
JWT_SECRET="your-32-character-secret-key-here"
JWT_REFRESH_SECRET="another-32-character-secret-key"

# App URLs
NEXT_PUBLIC_API_URL="https://yourdomain.com/seekho/api"
NEXT_PUBLIC_APP_URL="https://yourdomain.com/seekho"

# Node Environment
NODE_ENV="production"
```

## Node.js Setup

### Using Node.js Selector in cPanel

1. **Login to cPanel**
2. Navigate to **Setup Node.js App** (under Software)
3. Click **Create Application**
4. Configure:
   - **Node.js version**: 20.x
   - **Application mode**: Production
   - **Application root**: `public_html/seekho`
   - **Application URL**: yourdomain.com
   - **Application startup file**: `server.js`
5. Click **Create**

### Start the Application
1. Find your app in the Node.js Apps list
2. Click **Start App**
3. Note the port number assigned (e.g., `5000`)

### Custom Server for cPanel

Create `server.js` in your app root:

```javascript
const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');

const hostname = 'localhost';
const port = process.env.PORT || 3000;

const app = next({ hostname, port, dev: false });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  createServer(async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Error occurred handling', req.url, err);
      res.statusCode = 500;
      res.end('internal server error');
    }
  })
    .once('error', (err) => {
      console.error(err);
      process.exit(1);
    })
    .listen(port, () => {
      console.log(`> Ready on http://${hostname}:${port}`);
    });
});
```

## Application Build

### Option 1: Build Locally (Recommended)

1. **Build Next.js app locally**:
```bash
npm run build
# or
bun run build
```

2. **For standalone output** (smaller size):
Update `next.config.js`:
```javascript
module.exports = {
  output: 'standalone',
}
```

3. **Upload files** to cPanel via FTP/File Manager

### Option 2: Build on Server (Requires SSH)

```bash
# Clone repository
git clone https://your-repo.git
cd your-repo

# Install dependencies
npm install --production

# Build
npm run build

# Start
npm start
```

## Domain Configuration

### Setup Domain in cPanel

1. **Add Domain/Subdomain**
   - Go to **Domains** → **Create A New Domain**
   - Enter: `api.yourdomain.com` or `yourdomain.com/seekho`
   - Document root: `public_html/seekho`

2. **Setup SSL/HTTPS**
   - Go to **SSL/TLS** → **Install and Manage SSL**
   - Select domain
   - Click "Auto SSL" (recommended) or manually install certificate

3. **Configure Reverse Proxy** (if using subdomain)
   - Go to **Domains** → **Redirects**
   - Or use **Cloudflare** as proxy

### Point Domain to App

If using subdomain `api.yourdomain.com`:
1. Ensure Node.js app is running on port 5000
2. Set up reverse proxy in `.htaccess`:

```apache
RewriteEngine On

# Redirect root to app
RewriteRule ^$ /seekho/ [R=301,L]

# Proxy API requests
RewriteCond %{REQUEST_URI} ^/seekho/api [OR]
RewriteCond %{REQUEST_URI} ^/seekho/_next
RewriteRule ^(.*)$ http://localhost:5000/$1 [P,L]

# All other requests to Next.js
RewriteCond %{REQUEST_URI} !^/seekho/static
RewriteCond %{REQUEST_URI} !^/seekho/favicon.ico
RewriteRule ^(.*)$ http://localhost:5000/$1 [P,L]
```

## Database Connection

Update `prisma/schema.prisma` for MySQL:

```prisma
datasource db {
  provider = "mysql"
  url      = env("DATABASE_URL")
}

generator client {
  provider = "prisma-client-js"
}
```

Generate new Prisma client:
```bash
npx prisma generate
```

Run migrations:
```bash
npx prisma migrate deploy
```

## Troubleshooting

### Issue: App Won't Start

**Error**: `EADDRINUSE: Address already in use`

**Solution**:
```bash
# Find process using port
lsof -i :3000

# Kill process
kill <PID>

# Or use different port
PORT=3001 npm start
```

### Issue: Database Connection Failed

**Error**: `ECONNREFUSED`

**Solution**:
1. Verify database credentials in `.env`
2. Check if MySQL is running in cPanel
3. Ensure remote connections are allowed

### Issue: Static Files Not Loading

**Solution**:
1. Check file permissions (644 for files, 755 for folders)
2. Verify `.htaccess` configuration
3. Clear browser cache

### Issue: SSL/HTTPS Not Working

**Solution**:
1. Force HTTPS in `next.config.js`:
```javascript
module.exports = {
  async rewrites() {
    return [
      {
        source: '/:path*',
        destination: '/:path*',
      },
    ];
  },
  async headers() {
    return [
      {
        source: '/:path*',
        headers: [
          { key: 'Strict-Transport-Security', value: 'max-age=31536000' },
        ],
      },
    ];
  },
};
```

### Issue: Prisma Client Error

**Solution**:
```bash
# Regenerate Prisma client
npx prisma generate

# Push schema to database
npx prisma db push
```

## Performance Optimization for cPanel

### Enable Gzip Compression
Add to `.htaccess`:
```apache
<IfModule mod_deflate.c>
  AddOutputFilterByType DEFLATE text/html text/plain text/xml text/css application/javascript
</IfModule>
```

### Browser Caching
```apache
<IfModule mod_expires.c>
  ExpiresActive On
  ExpiresByType image/jpg "access plus 1 year"
  ExpiresByType image/jpeg "access plus 1 year"
  ExpiresByType image/gif "access plus 1 year"
  ExpiresByType image/png "access plus 1 year"
  ExpiresByType text/css "access plus 1 month"
  ExpiresByType application/pdf "access plus 1 month"
  ExpiresByType text/x-javascript "access plus 1 month"
</IfModule>
```

## Post-Deployment Checklist

- [ ] Database imported successfully
- [ ] `.env` file configured
- [ ] Node.js app started
- [ ] SSL certificate installed
- [ ] Domain pointing correctly
- [ ] Static files loading
- [ ] API endpoints responding
- [ ] Error logs checked

## Mobile App Configuration

### Connecting Mobile App to cPanel API

Both the web application and mobile app will share the same MySQL database through the Next.js API.

### 1. Update Mobile App Environment

In `skillswap-mobile/.env`:

```env
# Point to your cPanel domain
EXPO_PUBLIC_API_URL=https://yourdomain.com/api
EXPO_PUBLIC_SOCKET_URL=https://yourdomain.com
```

### 2. Build Mobile App

```bash
cd skillswap-mobile
expo build:android
# or
expo build:ios
```

### 3. API Endpoints Available

The mobile app will use these API endpoints (all pointing to your cPanel server):

| Endpoint | Description |
|---------|-------------|
| `/api/auth/register` | Register new user |
| `/api/auth/login` | Login user |
| `/api/auth/logout` | Logout user |
| `/api/auth/refresh` | Refresh access token |
| `/api/auth/me` | Get current user |
| `/api/auth/forgot-password` | Password reset |
| `/api/discover` | Find users by skills/location |
| `/api/matches` | Get/Like matches |
| `/api/sessions` | Manage sessions |
| `/api/conversations` | Chat conversations |
| `/api/rewards` | Rewards system |
| `/api/skills` | List skills |
| `/api/users` | User management |
| `/api/health` | Health check |

### 4. Shared Database

Both web and mobile share the same:
- **MySQL Database** - All user data, sessions, messages stored in the same database
- **Authentication** - JWT tokens work across both platforms
- **Real-time Chat** - Socket.io connects to the same server

## Quick Deploy Script

Create `deploy.sh`:
```bash
#!/bin/bash

echo "Deploying Seekho to cPanel..."

# Build locally
echo "Building application..."
npm run build

# Create deploy package
echo "Creating deploy package..."
tar -czf seekho-deploy.tar.gz .next public package.json package-lock.json server.js .env

# Upload via FTP
echo "Uploading to server..."
curl -T seekho-deploy.tar.gz ftp://yourdomain.com/public_html/

# SSH into server (if available)
ssh user@yourdomain.com << 'EOF'
cd public_html/seekho
tar -xzf seekho-deploy.tar.gz
npm install --production
pm2 restart seekho || node server.js &
EOF

echo "Deployment complete!"
```

## Support

For deployment issues:
- Check cPanel Error Logs (under Metrics)
- Contact hosting provider support
- Review Next.js documentation
