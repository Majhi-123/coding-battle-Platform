import { useEffect, useState } from 'react';
import io from 'socket.io-client';

let globalSocket = null;

export function useSocket() {
  const [socket, setSocket] = useState(null);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    if (globalSocket) {
      setSocket(globalSocket);
      setConnected(globalSocket.connected);
      return;
    }

    const wsUrl = import.meta.env.VITE_WS_URL || 'http://localhost:3000';
    const newSocket = io(wsUrl, {
      reconnection: true,
      reconnectionDelay: 1000,
      reconnectionDelayMax: 5000,
      reconnectionAttempts: 5,
    });

    newSocket.on('connect', () => {
      setConnected(true);
      console.log('Connected to WebSocket');
    });

    newSocket.on('disconnect', () => {
      setConnected(false);
      console.log('Disconnected from WebSocket');
    });

    globalSocket = newSocket;
    setSocket(newSocket);

    return () => {
      // Don't disconnect here - keep connection alive
    };
  }, []);

  return { socket, connected };
}
