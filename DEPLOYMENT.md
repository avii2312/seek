# Seekho Deployment Guide

## Table of Contents
1. [Overview](#overview)
2. [Prerequisites](#prerequisites)
3. [Environment Setup](#environment-setup)
4. [Local Development](#local-development)
5. [Production Deployment](#production-deployment)
6. [Docker Deployment](#docker-deployment)
7. [Cloud Deployment](#cloud-deployment)
8. [Monitoring & Maintenance](#monitoring--maintenance)
9. [Troubleshooting](#troubleshooting)

## Overview

This guide covers deployment of the Seekho Skill Swap Platform to various environments. The platform consists of:
- **Next.js Web Application** (`src/`)
- **Socket.io Server** (`server/`)
- **React Native Mobile App** (`skillswap-mobile/`)
- **PostgreSQL Database**
- **Redis Cache**

## Prerequisites

### System Requirements
- Node.js 20.x or later
- Docker & Docker Compose (v2+)
- Git
- PostgreSQL 15+ (if not using Docker)
- Redis 7+ (if not using Docker)

### Required Accounts
- Docker Hub (for container registry)
- Cloud provider account (AWS/GCP/Azure)
- Domain name with DNS access

## Environment Setup

### 1. Clone Repository
```bash
git clone https://github.com/your-org/skillswap.git
cd skillswap
```

### 2. Configure Environment Variables

Copy the example environment file and customize:
```bash
cp .env.example .env
```

Edit `.env` with your production values:
```env
# Database
DATABASE_URL="postgresql://user:password@db-host:5432/skillswap"

# Auth
JWT_SECRET="your-secure-random-string"
JWT_REFRESH_SECRET="your-secure-random-string"

# API URLs
NEXT_PUBLIC_API_URL="https://api.seekho.app"
NEXT_PUBLIC_SOCKET_URL="https://socket.seekho.app"

# Production settings
NODE_ENV="production"
```

### 3. Generate Prisma Client
```bash
bun run prisma generate
```

## Local Development

### Using Docker Compose (Recommended)
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down
```

### Manual Setup
```bash
# Terminal 1 - PostgreSQL
docker run -d \
  --name seekho-db \
  -e POSTGRES_DB=skillswap \
  -e POSTGRES_USER=skillswap \
  -e POSTGRES_PASSWORD=password \
  -p 5432:5432 \
  postgres:15

# Terminal 2 - Redis
docker run -d \
  --name seekho-redis \
  -p 6379:6379 \
  redis:7-alpine

# Terminal 3 - Next.js
bun run dev

# Terminal 4 - Socket Server
cd server && npm run dev
```

## Production Deployment

### Option 1: Single Server Deployment

#### 1. Prepare Server
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Docker
curl -fsSL https://get.docker.com | sh
sudo usermod -aG docker $USER

# Install Docker Compose
sudo curl -L "https://github.com/docker/compose/releases/latest/download/docker-compose-$(uname -s)-$(uname -m)" -o /usr/local/bin/docker-compose
sudo chmod +x /usr/local/bin/docker-compose
```

#### 2. Configure Nginx
```bash
sudo apt install nginx -y
sudo nano /etc/nginx/sites-available/seekho
```

Nginx configuration:
```nginx
server {
    listen 80;
    server_name api.seekho.app;
    return 301 https://$server_name$request_uri;
}

server {
    listen 443 ssl http2;
    server_name api.seekho.app;

    ssl_certificate /etc/letsencrypt/live/api.seekho.app/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/api.seekho.app/privkey.pem;

    location / {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }

    location /socket.io {
        proxy_pass http://localhost:3001;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

#### 3. Setup SSL with Let's Encrypt
```bash
sudo apt install certbot python3-certbot-nginx -y
sudo certbot --nginx -d api.seekho.app
```

#### 4. Deploy Application
```bash
# Build and start
docker-compose -f docker-compose.yml -f docker-compose.prod.yml up -d --build
```

### Option 2: Kubernetes Deployment

#### 1. Create Kubernetes Manifests
```yaml
# k8s/namespace.yaml
apiVersion: v1
kind: Namespace
metadata:
  name: seekho
---
# k8s/deployment.yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  name: seekho-web
  namespace: seekho
spec:
  replicas: 3
  selector:
    matchLabels:
      app: seekho-web
  template:
    metadata:
      labels:
        app: seekho-web
    spec:
      containers:
      - name: web
        image: seekho/web:latest
        ports:
        - containerPort: 3000
        env:
        - name: DATABASE_URL
          valueFrom:
            secretKeyRef:
              name: seekho-secrets
              key: database-url
        resources:
          requests:
            memory: "256Mi"
            cpu: "250m"
          limits:
            memory: "512Mi"
            cpu: "500m"
---
# k8s/service.yaml
apiVersion: v1
kind: Service
metadata:
  name: seekho-web
  namespace: seekho
spec:
  selector:
    app: seekho-web
  ports:
  - port: 80
    targetPort: 3000
  type: LoadBalancer
```

#### 2. Apply Kubernetes Resources
```bash
kubectl apply -f k8s/
```

### Option 3: Cloud Platform Deployment

#### Vercel (Recommended for Next.js)
```bash
# Install Vercel CLI
npm i -g vercel

# Deploy
vercel --prod
```

#### Render
1. Connect GitHub repository
2. Create web service
3. Configure environment variables
4. Deploy

#### Railway
```bash
# Install Railway CLI
npm i -g @railway/cli

# Login and deploy
railway login
railway init
railway up
```

## Docker Deployment

### Build Images
```bash
# Web application
docker build -t seekho/web:latest .

# Socket server
cd server && docker build -t seekho/socket:latest .
```

### Push to Registry
```bash
# Login to Docker Hub
docker login

# Push images
docker push seekho/web:latest
docker push seekho/socket:latest
```

### Production Compose File
```yaml
# docker-compose.prod.yml
version: '3.8'

services:
  postgres:
    image: postgres:15-alpine
    environment:
      POSTGRES_DB: skillswap
      POSTGRES_USER: ${DB_USER}
      POSTGRES_PASSWORD: ${DB_PASSWORD}
    volumes:
      - postgres_data:/var/lib/postgresql/data
    networks:
      - seekho-network

  redis:
    image: redis:7-alpine
    command: redis-server --maxmemory 256mb --maxmemory-policy allkeys-lru
    volumes:
      - redis_data:/data
    networks:
      - seekho-network

  web:
    image: seekho/web:latest
    environment:
      - DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/skillswap
      - REDIS_URL=redis://redis:6379
      - NODE_ENV=production
    ports:
      - "3000:3000"
    depends_on:
      - postgres
      - redis
    networks:
      - seekho-network
    restart: unless-stopped

  socket:
    image: seekho/socket:latest
    environment:
      - DATABASE_URL=postgresql://${DB_USER}:${DB_PASSWORD}@postgres:5432/skillswap
      - NODE_ENV=production
    ports:
      - "3001:3001"
    depends_on:
      - postgres
    networks:
      - seekho-network
    restart: unless-stopped

volumes:
  postgres_data:
  redis_data:

networks:
  seekho-network:
    driver: bridge
```

## Monitoring & Maintenance

### Health Checks
```bash
# Check API health
curl https://api.seekho.app/api/route

# Check database connection
bun run prisma db push && echo "Database connected"
```

### Logs
```bash
# View application logs
docker-compose logs -f web

# View socket server logs
docker-compose logs -f socket
```

### Database Backups
```bash
# Create backup
docker exec seekho-db pg_dump -U skillswap skillswap > backup.sql

# Restore backup
docker exec -i seekho-db psql -U skillswap skillswap < backup.sql
```

### Automatic Backups (Cron)
```bash
# Add to crontab
0 2 * * * docker exec seekho-db pg_dump -U skillswap skillswap | gzip > /backups/skillswap_$(date +\%Y\%m\%d).sql.gz
```

### Scaling
```bash
# Scale web containers
docker-compose scale web=3

# Scale socket servers (use负载均衡器)
docker-compose scale socket=2
```

## Troubleshooting

### Common Issues

#### 1. Database Connection Failed
```bash
# Check database status
docker-compose ps postgres

# Check logs
docker-compose logs postgres

# Restart database
docker-compose restart postgres
```

#### 2. Memory Issues
```bash
# Check container memory usage
docker stats

# Increase memory limits in docker-compose.yml
```

#### 3. SSL Certificate Issues
```bash
# Renew Let's Encrypt certificate
sudo certbot renew

# Force renewal
sudo certbot renew --force-renewal
```

#### 4. WebSocket Connection Failed
```bash
# Check socket server logs
docker-compose logs socket

# Verify CORS settings
# Ensure nginx proxy is configured for WebSocket upgrade
```

### Performance Optimization

#### Database
```sql
-- Add indexes for frequently queried columns
CREATE INDEX CONCURRENTLY idx_users_location ON users(latitude, longitude);
CREATE INDEX CONCURRENTLY idx_sessions_date ON sessions(date);
```

#### Redis
```bash
# Monitor Redis performance
redis-cli info stats
```

### Security Checklist

- [ ] Enable HTTPS everywhere
- [ ] Rotate JWT secrets regularly
- [ ] Enable rate limiting
- [ ] Configure CORS properly
- [ ] Set up audit logging
- [ ] Enable DDoS protection
- [ ] Configure backup retention
- [ ] Regular security updates

## Rollback Procedure

```bash
# List previous images
docker images seekho/web

# Rollback to previous version
docker-compose pull seekho/web:previous
docker-compose up -d seekho-web

# Or rollback image tag
docker tag seekho/web:<previous-version> seekho/web:latest
docker-compose restart web
```

## Support

For deployment issues, contact:
- Email: devops@seekho.app
- Slack: #deployment-support
