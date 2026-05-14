# Quick Start Guide - Multiplayer Coding Battle Platform

## System Requirements

- Node.js 16 or higher
- Docker & Docker Compose
- npm or yarn
- Git (recommended)

## Installation Steps

### Step 1: Clone/Navigate to Project

```bash
cd c:\Users\Dell\Desktop\JS\ projects
```

### Step 2: Run Setup Script

**For Windows:**
```bash
setup.bat
```

**For macOS/Linux:**
```bash
bash setup.sh
```

### Step 3: Manual Setup (if scripts don't work)

```bash
# 1. Install root dependencies
npm install

# 2. Install client dependencies
cd client
npm install
cd ..

# 3. Start Docker services
docker-compose up -d

# 4. Initialize database
docker exec -i multicoding_postgres psql -U user -d coding_battle < db_schema.sql
```

### Step 4: Verify Services

Check that all services are running:

```bash
# Check Docker containers
docker-compose ps

# Verify database
docker exec -i multicoding_postgres psql -U user -d coding_battle -c "SELECT * FROM users LIMIT 1;"

# Verify Redis
docker exec multicoding_redis redis-cli ping
```

### Step 5: Start Development Servers

**Terminal 1 - Backend Server:**
```bash
npm run dev:server
```

You should see:
```
🚀 Server listening on port 3000
📡 WebSocket server ready for connections
```

**Terminal 2 - Frontend Client:**
```bash
cd client
npm run dev
```

You should see:
```
VITE v[version] ready in [time] ms

➜  Local:   http://localhost:5173/
```

### Step 6: Open in Browser

Navigate to: **http://localhost:5173**

## First Time Use

1. **Register**: Create a new account with username, email, and password
2. **Join Queue**: Click "Join Queue" to find an opponent
3. **Wait**: You'll be matched with another player (in test mode, can open 2 browser windows)
4. **Battle**: You have 15 minutes to write code
5. **Submit**: Submit your solution and see results

## Troubleshooting

### Issue: Docker containers not starting

```bash
# Make sure Docker is running
docker ps

# If not running, start Docker Desktop or daemon

# Restart containers
docker-compose restart
```

### Issue: Database errors

```bash
# Check database logs
docker-compose logs postgres

# Re-initialize database
docker exec -i multicoding_postgres psql -U user -d coding_battle < db_schema.sql

# Or connect and run SQL manually
docker exec -it multicoding_postgres psql -U user -d coding_battle
```

### Issue: Redis connection failed

```bash
# Check Redis logs
docker-compose logs redis

# Verify Redis is accessible
docker exec multicoding_redis redis-cli PING

# Should return: PONG
```

### Issue: WebSocket connection failed

Make sure both servers are running:
- Backend on http://localhost:3000
- Frontend on http://localhost:5173

Check browser console (F12) for error messages.

### Issue: Authentication errors

- Verify backend server is running
- Check `.env` file has correct JWT_SECRET
- Clear browser localStorage: `localStorage.clear()` in console

## Environment Variables

Located in `.env` file:

```
PORT=3000                                           # Backend server port
NODE_ENV=development                               # Environment
DATABASE_URL=postgres://user:pass@localhost:5432/coding_battle
REDIS_URL=redis://localhost:6379
CLIENT_URL=http://localhost:5173                  # Frontend URL
JWT_SECRET=your_jwt_secret_key_change_in_production
```

## File Structure Created

```
multiplayer-coding-battle/
├── server/
│   ├── config/          # DB, Redis, Constants
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic
│   ├── models/          # Database queries
│   ├── middleware/      # Auth, error handling
│   ├── websocket/       # Socket.IO handlers
│   └── index.js         # Main server
├── client/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── hooks/       # Custom React hooks
│   │   ├── styles/      # CSS files
│   │   └── index.jsx    # React entry point
│   └── vite.config.js
├── db_schema.sql        # Database schema
├── docker-compose.yml   # Services
├── .env                 # Environment config
├── .gitignore
├── setup.sh / setup.bat # Setup scripts
└── README.md
```

## Development Commands

```bash
# Backend
npm run dev:server          # Run with auto-reload
npm start                   # Run production

# Frontend
cd client && npm run dev    # Development server
cd client && npm run build  # Production build
cd client && npm run preview # Preview build

# Database
docker exec -it multicoding_postgres psql -U user -d coding_battle

# Redis CLI
docker exec -it multicoding_redis redis-cli

# Logs
docker-compose logs -f postgres
docker-compose logs -f redis
docker-compose logs -f
```

## Testing Locally

### Test with 2 Players

1. Open http://localhost:5173 in first browser window
2. Register/Login as Player 1
3. Open http://localhost:5173 in incognito/private window
4. Register/Login as Player 2
5. Both players click "Join Queue"
6. Once matched, battle begins!

### Test with 1 Player

- Just join queue and wait (in real deployment, you'd match with another real player)
- Or manually test endpoints with curl/Postman

## API Testing

### Register User
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","email":"test@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"username":"testuser","password":"password123"}'
```

### Get Contests
```bash
curl http://localhost:3000/api/contests
```

### Get Rankings
```bash
curl http://localhost:3000/api/rankings
```

## Performance Notes

- Platform handles concurrent matches efficiently with Redis
- WebSocket events broadcast only to players in same match
- Database queries use connection pooling (max 20 connections)
- Leaderboards cached in Redis (1-minute TTL)

## Next Steps for Production

1. Change JWT_SECRET to secure random value
2. Use HTTPS/WSS for production
3. Setup auto-scaling with multiple server instances
4. Configure Redis Cluster for horizontal scaling
5. Add database backups and monitoring
6. Setup CI/CD pipeline
7. Add rate limiting middleware
8. Implement logging/monitoring system

## Support

- Check `/health`, `/api/health/db`, `/api/health/redis` for status
- Enable debug logging by setting `DEBUG=*` environment variable
- Check docker-compose logs for service errors
- Review database schema in `db_schema.sql`

## Documentation

- **README.md**: Full project documentation
- **db_schema.sql**: Database structure
- **docker-compose.yml**: Services configuration
- **server/config/constants.js**: Configuration constants

---

**Happy battling!** 🚀⚔️
