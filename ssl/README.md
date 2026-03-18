# SSL Certificates

This directory should contain SSL certificates for HTTPS in production.

## Required Files

- `cert.pem` - SSL certificate
- `key.pem` - Private key

## How to Obtain Free SSL Certificates

### Using Let's Encrypt (Recommended)

1. Install Certbot:
```bash
sudo apt install certbot python3-certbot-nginx
```

2. Generate certificates:
```bash
sudo certbot certonly --nginx -d yourdomain.com -d www.yourdomain.com
```

3. Copy certificates to this directory:
```bash
sudo cp /etc/letsencrypt/live/yourdomain.com/fullchain.pem ./cert.pem
sudo cp /etc/letsencrypt/live/yourdomain.com/privkey.pem ./key.pem
```

### Self-Signed Certificates (Development Only)

For local development, you can generate self-signed certificates:

```bash
openssl req -x509 -nodes -days 365 -newkey rsa:2048 \
  -keyout ./key.pem -out ./cert.pem \
  -subj "/C=US/ST=State/L=City/O=Organization/CN=localhost"
```

⚠️ **Warning**: Self-signed certificates should never be used in production!
