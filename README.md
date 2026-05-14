# ⚔️ Multiplayer Coding Battle Platform

A real-time multiplayer coding battle platform with live coding duels, matchmaking, contests, and ranking systems.

## Features

- **Real-time Matchmaking**: Random queue-based opponent matching using Redis
- **Live Coding Battles**: 15-minute timed matches with live code synchronization
- **Time-based Contests**: Create and participate in scheduled competitions with leaderboards
- **User Rankings**: ELO-based ranking system with global leaderboards
- **Scalable Architecture**: Built on Node.js, Socket.IO, PostgreSQL, and Redis

## Tech Stack

- **Frontend**: React 18, Socket.IO Client, Monaco Editor, Vite
- **Backend**: Node.js, Express, Socket.IO, PostgreSQL, Redis
- **Authentication**: JWT with bcrypt password hashing
- **Deployment**: Docker Compose for local development

## Prerequisites

- Node.js 16+
- Docker & Docker Compose (for PostgreSQL and Redis)
- npm or yarn

## Setup

### 1. Install Dependencies

```bash
npm install
cd client && npm install && cd ..
```

### 2. Start Services (PostgreSQL & Redis)

```bash
docker-compose up -d
```

### 3. Initialize Database

```bash
# Connect to PostgreSQL and run schema
psql -h localhost -U user -d coding_battle -f db_schema.sql
```

Or use Docker:
```bash
docker exec -i multicoding_postgres psql -U user -d coding_battle < db_schema.sql
```

### 4. Configure Environment

Create `.env` file (already exists, update if needed):
```
PORT=3000
NODE_ENV=development
DATABASE_URL=postgres://user:pass@localhost:5432/coding_battle
REDIS_URL=redis://localhost:6379
CLIENT_URL=http://localhost:5173
JWT_SECRET=your_jwt_secret_key_change_in_production
```

### 5. Run the Platform

**Terminal 1 - Backend:**
```bash
npm run dev:server
```

**Terminal 2 - Frontend:**
```bash
cd client && npm run dev
```

Visit `http://localhost:5173` in your browser.

## Project Structure

```
├── server/
│   ├── config/          # Database, Redis, constants
│   ├── routes/          # API endpoints
│   ├── services/        # Business logic (matchmaker, contests)
│   ├── models/          # Database models
│   ├── middleware/      # Auth, error handling
│   ├── websocket/       # Socket.IO handlers
│   └── index.js         # Express app entry
├── client/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── hooks/       # Custom hooks
│   │   ├── services/    # API clients
│   │   ├── styles/      # CSS files
│   │   └── index.jsx    # React entry
│   ├── index.html
│   └── vite.config.js
├── db_schema.sql        # Database schema
├── docker-compose.yml   # Services config
└── package.json
```

## API Endpoints

### Authentication
- `POST /api/auth/register` - User registration
- `POST /api/auth/login` - User login

### Contests
- `GET /api/contests` - List all contests
- `GET /api/contests/:id` - Contest details
- `POST /api/contests/:id/join` - Join contest (requires auth)
- `GET /api/contests/:id/leaderboard` - Contest leaderboard

### Rankings
- `GET /api/rankings` - Global rankings
- `GET /api/rankings/:userId` - User ranking

## WebSocket Events

### Client → Server
- `joinQueue` - Join matchmaking queue
- `leaveQueue` - Leave queue
- `codeChange` - Send code update
- `submitCode` - Submit solution
- `battleEnd` - End battle

### Server → Client
- `matchFound` - Opponent found
- `opponentCode` - Opponent's code update
- `submissionResult` - Submission result
- `battleEnd` - Battle ended with winner

## Usage

1. **Register/Login**: Create account or login with existing credentials
2. **Join Queue**: Click "Join Queue" to find an opponent
3. **Battle**: Once matched, you have 15 minutes to write and submit code
4. **View Contests**: Browse and join time-based competitions
5. **Check Rankings**: View global rankings and your stats

## Development

### Run Tests
```bash
# Not yet implemented
npm test
```

### Database Migrations
```bash
# Use db_schema.sql for updates
```

### Redis CLI
```bash
docker exec -it multicoding_redis redis-cli
```

### PostgreSQL CLI
```bash
docker exec -it multicoding_postgres psql -U user -d coding_battle
```

## Scaling Notes

- **Horizontal Scaling**: Redis session storage allows multiple server instances
- **Load Balancing**: Use Redis pub/sub for cross-server messaging
- **Database**: Connection pooling configured with 20 connections
- **Cache Strategy**: 5-min user stats, 1-min leaderboards, 30-sec contests

## Common Issues

### Can't connect to database
- Ensure Docker containers are running: `docker-compose ps`
- Check DATABASE_URL in .env
- Run db_schema.sql: `docker exec -i multicoding_postgres psql -U user -d coding_battle < db_schema.sql`

### WebSocket connection failed
- Ensure backend is running on port 3000
- Check CLIENT_URL in .env matches your frontend

### Password hash errors
- Ensure bcryptjs is installed: `npm install bcryptjs`

## Performance Optimization

The platform uses several optimization techniques:
- **Redis Caching**: User stats, leaderboards, active contests
- **Connection Pooling**: PostgreSQL and Redis connections reused
- **Batch Updates**: Leaderboard calculations done periodically
- **Socket.IO Rooms**: Efficient message broadcasting per match

## Future Features

- [ ] Judge system with test case validation
- [ ] Multiple programming languages support
- [ ] Problem repository and difficulty ratings
- [ ] User profiles and match history
- [ ] Real-time notifications
- [ ] Team competitions
- [ ] Mobile app

## License

MIT

## Support

For issues or questions, create an issue in the repository.

