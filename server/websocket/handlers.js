import { SOCKET_EVENTS } from '../config/constants.js';
import Matchmaker from '../services/matchmaker.js';

let matchmaker = null;
const userSockets = new Map(); // userId -> socket mapping

export function initializeWebSocketHandlers(io, redisClient, pool) {
  matchmaker = new Matchmaker(redisClient, pool);
  matchmaker.start();

  io.on('connection', (socket) => {
    console.log(`Socket connected: ${socket.id}`);

    socket.on(SOCKET_EVENTS.JOIN_QUEUE, async ({ userId, username }) => {
      try {
        userSockets.set(userId, socket);
        socket.userId = userId;
        socket.username = username;

        const position = await matchmaker.joinQueue(userId, username);
        socket.emit('queued', { position, queueSize: position });

        console.log(`User ${username} joined queue at position ${position}`);

        // Check for matches periodically
        const checkMatches = setInterval(async () => {
          const match = await matchmaker.tryMatch();
          if (match) {
            clearInterval(checkMatches);

            const player1Socket = userSockets.get(match.player1.id);
            const player2Socket = userSockets.get(match.player2.id);

            if (player1Socket) {
              player1Socket.join(match.id);
              player1Socket.emit(SOCKET_EVENTS.MATCH_FOUND, {
                matchId: match.id,
                opponent: match.player2,
              });
            }

            if (player2Socket) {
              player2Socket.join(match.id);
              player2Socket.emit(SOCKET_EVENTS.MATCH_FOUND, {
                matchId: match.id,
                opponent: match.player1,
              });
            }
          }
        }, 1000);

        socket.on(SOCKET_EVENTS.LEAVE_QUEUE, async () => {
          clearInterval(checkMatches);
          await matchmaker.leaveQueue(userId);
          socket.emit('leftQueue');
        });
      } catch (err) {
        console.error('Error joining queue:', err);
        socket.emit('error', { message: 'Failed to join queue' });
      }
    });

    socket.on(SOCKET_EVENTS.START_BATTLE, async ({ matchId }) => {
      try {
        const matchState = await matchmaker.getMatchState(matchId);
        if (matchState) {
          io.to(matchId).emit(SOCKET_EVENTS.START_BATTLE, {
            matchId,
            duration: 900, // 15 minutes
            problem: { title: 'Sample Problem', description: 'Write a solution' },
          });
        }
      } catch (err) {
        console.error('Error starting battle:', err);
      }
    });

    socket.on(SOCKET_EVENTS.CODE_CHANGE, ({ matchId, code }) => {
      socket.to(matchId).emit(SOCKET_EVENTS.OPPONENT_CODE, { code });
    });

    socket.on(SOCKET_EVENTS.SUBMIT_CODE, async ({ matchId, code }) => {
      try {
        const score = Math.floor(Math.random() * 1000);
        io.to(matchId).emit(SOCKET_EVENTS.SUBMISSION_RESULT, {
          by: socket.username,
          score,
        });
        console.log(`${socket.username} submitted code for match ${matchId}`);
      } catch (err) {
        console.error('Error submitting code:', err);
      }
    });

    socket.on(SOCKET_EVENTS.BATTLE_END, async ({ matchId, winnerId }) => {
      try {
        await matchmaker.endMatch(matchId, winnerId);
        io.to(matchId).emit(SOCKET_EVENTS.BATTLE_END, { winnerId });
        console.log(`Match ${matchId} ended`);
      } catch (err) {
        console.error('Error ending battle:', err);
      }
    });

    socket.on('disconnect', async () => {
      if (socket.userId) {
        await matchmaker.leaveQueue(socket.userId);
        userSockets.delete(socket.userId);
      }
      console.log(`Socket disconnected: ${socket.id}`);
    });
  });
}
