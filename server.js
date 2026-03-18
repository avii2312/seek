/**
 * Seekho Custom Server for cPanel Deployment
 * This server combines Next.js with Express for API routes
 */

const { createServer } = require('http');
const { parse } = require('url');
const next = require('next');
const express = require('express');

const dev = process.env.NODE_ENV !== 'production';
const hostname = 'localhost';
const port = process.env.PORT || 3000;

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

// Mock Prisma client for production (uses direct MySQL connections)
const { PrismaClient } = require('@prisma/client');

async function createServerWithExpress() {
  await app.prepare();
  
  const server = express();
  
  // Body parser middleware
  server.use(express.json());
  server.use(express.urlencoded({ extended: true }));
  
  // CORS headers for API
  server.use((req, res, next) => {
    res.header('Access-Control-Allow-Origin', process.env.FRONTEND_URL || '*');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
    if (req.method === 'OPTIONS') {
      return res.sendStatus(200);
    }
    next();
  });
  
  // Health check endpoint
  server.get('/api/health', (req, res) => {
    res.json({ 
      status: 'healthy', 
      timestamp: new Date().toISOString(),
      uptime: process.uptime()
    });
  });
  
  // API Routes
  server.all('/api/*', async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      
      // Handle Next.js API routes
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('API Error:', err);
      res.status(500).json({ error: 'Internal server error' });
    }
  });
  
  // All other requests go to Next.js
  server.all('*', async (req, res) => {
    try {
      const parsedUrl = parse(req.url, true);
      await handle(req, res, parsedUrl);
    } catch (err) {
      console.error('Page Error:', err);
      res.status(500).send('Internal server error');
    }
  });
  
  return server;
}

createServerWithExpress()
  .then((server) => {
    server.listen(port, (err) => {
      if (err) {
        console.error('Failed to start server:', err);
        process.exit(1);
      }
      console.log(`> Seekho server ready on http://${hostname}:${port}`);
      console.log(`> Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  })
  .catch((err) => {
    console.error('Failed to create server:', err);
    process.exit(1);
  });
