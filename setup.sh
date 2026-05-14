#!/bin/bash

echo "🚀 Multiplayer Coding Battle - Setup Script"
echo ""

# Check if Docker is running
echo "📦 Checking Docker..."
if ! docker ps &> /dev/null; then
    echo "❌ Docker is not running. Please start Docker and try again."
    exit 1
fi

# Start services
echo "🐘 Starting PostgreSQL and Redis..."
docker-compose up -d

# Wait for services to be ready
echo "⏳ Waiting for services to start..."
sleep 3

# Install dependencies
echo "📥 Installing dependencies..."
npm install

echo "📥 Installing client dependencies..."
cd client && npm install && cd ..

# Initialize database
echo "🗄️  Initializing database..."
docker exec -i multicoding_postgres psql -U user -d coding_battle < db_schema.sql 2>/dev/null || true

echo ""
echo "✅ Setup complete!"
echo ""
echo "🎮 To start the platform:"
echo ""
echo "Terminal 1 - Backend:"
echo "  npm run dev:server"
echo ""
echo "Terminal 2 - Frontend:"
echo "  cd client && npm run dev"
echo ""
echo "Then open: http://localhost:5173"
echo ""
