# 🚀 Seekho - Skill Swap Platform

A production-ready skill exchange platform where users teach what they know and learn what they love. Built with Next.js 16, React Native, Node.js, and modern cloud-native technologies.

## ✨ Features

### Core Features
- **🧑‍🏫 Skill Matching** - Find people who teach what you want to learn
- **💬 Real-time Chat** - Instant messaging with Socket.io
- **📅 Session Scheduling** - Book and manage learning sessions with Google Meet integration
- **🏆 Karma Points** - Earn rewards for helping others
- **🎁 Rewards System** - Redeem karma for perks and gifts
- **📍 Location Discovery** - Find nearby skill partners
- **⭐ Reviews & Ratings** - Build reputation with peer reviews

### Technical Features
- **🔐 Secure Authentication** - JWT-based auth with refresh tokens
- **📱 Cross-platform** - Web (Next.js) and Mobile (React Native)
- **☁️ Cloud-ready** - Docker, Kubernetes, CI/CD pipelines
- **♿ Accessible** - WCAG 2.1 compliant
- **🌙 Dark Mode** - Full theme support
- **📊 Analytics** - Performance monitoring

## 🏗️ Architecture

```
┌─────────────────┐     ┌─────────────────┐     ┌─────────────────┐
│   Web Client    │     │  Mobile App     │     │  Socket Server   │
│   (Next.js)     │     │ (React Native)  │     │   (Node.js)     │
└────────┬────────┘     └────────┬────────┘     └────────┬────────┘
         │                       │                       │
         └───────────────────────┼───────────────────────┘
                                 │
                          ┌──────┴──────┐
                          │   NGINX      │
                          │  (Reverse    │
                          │   Proxy)     │
                          └──────┬──────┘
                                 │
         ┌───────────────────────┼───────────────────────┐
         │                       │                       │
  ┌──────┴──────┐        ┌──────┴──────┐        ┌──────┴──────┐
  │  Next.js     │        │  PostgreSQL │        │    Redis     │
  │  API Server  │        │  (Database) │        │   (Cache)    │
  └──────────────┘        └─────────────┘        └─────────────┘
```

## 🚀 Quick Start

### Prerequisites
- Node.js 20+
- PostgreSQL 15+
- Redis 7+
- Bun or npm

### Environment Setup

1. **Clone the repository**
```bash
git clone https://github.com/your-org/skillswap.git
cd skillswap
```

2. **Install dependencies**
```bash
# Web app
cd src && bun install

# Socket server
cd ../server && npm install

# Mobile app
cd ../skillswap-mobile && npm install
```

3. **Configure environment variables**

Copy `.env.example` to `.env` and fill in your values:
```bash
# Database
DATABASE_URL="postgresql://user:password@localhost:5432/skillswap"

# Auth
JWT_SECRET="your-super-secret-jwt-key"
JWT_REFRESH_SECRET="your-refresh-secret"

# API
NEXT_PUBLIC_API_URL="http://localhost:3000/api"
NEXT_PUBLIC_SOCKET_URL="http://localhost:3001"

# Redis
REDIS_URL="redis://localhost:6379"
```

4. **Setup database**
```bash
# Generate Prisma client
bun run prisma generate

# Run migrations
bun run prisma migrate dev

# Seed initial data
bun run prisma db seed
```

5. **Start development servers**
```bash
# Terminal 1 - Next.js
bun run dev

# Terminal 2 - Socket Server
bun run socket:dev

# Terminal 3 - PostgreSQL
docker run -d -p 5432:5432 postgres:15

# Terminal 4 - Redis
docker run -d -p 6379:6379 redis:7
```

## 📁 Project Structure

```
skillswap/
├── src/                      # Next.js Web Application
│   ├── app/                  # App Router pages
│   │   ├── api/             # API routes
│   │   ├── app/             # Protected app pages
│   │   └── page.tsx         # Landing page
│   ├── components/          # React components
│   │   └── ui/             # shadcn/ui components
│   ├── lib/                 # Utilities
│   │   ├── auth.ts         # Auth utilities
│   │   ├── db.ts           # Database client
│   │   └── validation-schemas.ts
│   └── stores/              # Zustand stores
├── server/                   # Socket Server
│   ├── src/
│   │   ├── routes/         # API routes
│   │   └── middleware/     # Auth middleware
│   └── prisma/            # Server schema
├── skillswap-mobile/        # React Native App
│   ├── app/               # Expo pages
│   ├── src/
│   │   ├── components/    # RN components
│   │   ├── services/      # API & Socket services
│   │   └── stores/        # Zustand stores
│   └── assets/            # Images, fonts, etc.
├── prisma/                # Database schema
├── docker-compose.yml     # Docker services
├── Dockerfile            # Production build
└── .github/workflows/    # CI/CD pipelines
```

## 🔧 Available Scripts

### Web Application
```bash
bun run dev          # Start development server
bun run build        # Build for production
bun run start        # Start production server
bun run lint         # Run ESLint
bun run prisma       # Prisma CLI
```

### Socket Server
```bash
cd server
npm run dev          # Development
npm run build        # Build
npm start            # Production
```

### Docker
```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Stop services
docker-compose down

# Rebuild images
docker-compose build --no-cache
```

## 📚 API Documentation

### Authentication
```
POST /api/auth/register  - Register new user
POST /api/auth/login     - Login user
POST /api/auth/logout    - Logout user
POST /api/auth/refresh   - Refresh access token
GET  /api/auth/me       - Get current user
```

### Users
```
GET    /api/users           - List users
GET    /api/users/:id       - Get user by ID
PUT    /api/users           - Update user
PUT    /api/users/skills    - Update user skills
PUT    /api/users/location  - Update location
```

### Discovery
```
GET /api/discover - Find users by skills/location
```

### Matches
```
GET  /api/matches - Get user matches
POST /api/matches - Like a user
```

### Sessions
```
GET  /api/sessions           - List sessions
POST /api/sessions          - Create session
GET  /api/sessions/:id      - Get session
POST /api/sessions/:id/reviews - Add review
```

### Conversations
```
GET  /api/conversations           - List conversations
GET  /api/conversations/:id       - Get conversation
GET  /api/conversations/:id/messages - Get messages
POST /api/conversations/:id/messages - Send message
```

### Rewards
```
GET  /api/rewards     - List rewards
POST /api/rewards     - Claim reward
```

## 🧪 Testing

```bash
# Run unit tests
bun run test

# Run e2e tests
bun run test:e2e

# Run with coverage
bun run test:coverage
```

## 🚢 Deployment

### Production with Docker

1. **Build the image**
```bash
docker build -t seekho/web:latest .
```

2. **Run with docker-compose**
```bash
docker-compose -f docker-compose.prod.yml up -d
```

### Manual Deployment

1. **Build application**
```bash
bun run build
```

2. **Start production server**
```bash
NODE_ENV=production bun start
```

### Environment Variables for Production

```env
# Required
DATABASE_URL="postgresql://..."
JWT_SECRET="..."
JWT_REFRESH_SECRET="..."

# Optional
NEXT_PUBLIC_API_URL="https://api.seekho.app"
REDIS_URL="redis://..."
```

## 📈 Monitoring & Analytics

The application includes:
- **Error Tracking** - Sentry integration
- **Performance** - Vercel Analytics
- **Logging** - Structured JSON logs
- **Health Checks** - /api/route endpoint

## 🔐 Security

- ✅ JWT with refresh tokens
- ✅ Password hashing (bcrypt)
- ✅ Rate limiting
- ✅ Input validation (Zod)
- ✅ CORS protection
- ✅ Helmet.js security headers
- ✅ SQL injection prevention (Prisma)
- ✅ XSS protection

## 🌍 Internationalization

The app supports multiple languages:
- English (en)
- Hindi (hi) - Coming soon
- Spanish (es) - Coming soon

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 🙏 Acknowledgments

- [Next.js](https://nextjs.org/) - React Framework
- [Prisma](https://prisma.io/) - Database ORM
- [Socket.io](https://socket.io/) - Real-time communication
- [Radix UI](https://radix-ui.com/) - Accessible components
- [Tailwind CSS](https://tailwindcss.com/) - Styling

---

Built with ❤️ by the Seekho Team
