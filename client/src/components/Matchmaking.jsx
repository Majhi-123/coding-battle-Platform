import React, { useState, useEffect } from 'react';
import '../styles/Matchmaking.css';

export default function Matchmaking({ socket, user }) {
  const [queued, setQueued] = useState(false);
  const [queuePosition, setQueuePosition] = useState(null);
  const [waitTime, setWaitTime] = useState(0);

  const joinQueue = () => {
    if (!socket) return;
    socket.emit('joinQueue', { userId: user.id, username: user.username });
    setQueued(true);
  };

  const leaveQueue = () => {
    if (!socket) return;
    socket.emit('leaveQueue', { userId: user.id });
    setQueued(false);
    setQueuePosition(null);
    setWaitTime(0);
  };

  useEffect(() => {
    if (!socket) return;

    socket.on('queued', ({ position }) => {
      setQueuePosition(position);
    });

    return () => socket.off('queued');
  }, [socket]);

  useEffect(() => {
    if (!queued) return;
    const timer = setInterval(() => setWaitTime((t) => t + 1), 1000);
    return () => clearInterval(timer);
  }, [queued]);

  return (
    <div className="matchmaking-container">
      <h2>Find a Opponent</h2>

      {!queued ? (
        <div className="queue-status">
          <p>Ready to battle? Join the queue and find an opponent!</p>
          <button onClick={joinQueue} className="btn-join-queue">
            🎮 Join Queue
          </button>
        </div>
      ) : (
        <div className="queue-status active">
          <p>⏳ Waiting in queue...</p>
          <p className="queue-info">Position: #{queuePosition}</p>
          <p className="wait-time">Wait time: {waitTime}s</p>
          <button onClick={leaveQueue} className="btn-leave-queue">
            ❌ Leave Queue
          </button>
        </div>
      )}
    </div>
  );
}
