import React, { useState, useEffect } from 'react';
import { useSocket } from '../hooks/useSocket';
import Auth from './Auth';
import Matchmaking from './Matchmaking';
import Battle from './Battle';
import Contests from './Contests';
import '../styles/App.css';

export default function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const { socket, connected } = useSocket();
  const [view, setView] = useState('menu');
  const [matchData, setMatchData] = useState(null);

  useEffect(() => {
    const token = localStorage.getItem('token');
    const userData = localStorage.getItem('user');
    if (token && userData) {
      try {
        setUser(JSON.parse(userData));
      } catch (err) {
        localStorage.removeItem('token');
        localStorage.removeItem('user');
      }
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    if (!socket || !user) return;

    socket.on('matchFound', (data) => {
      setMatchData(data);
      setView('battle');
    });

    return () => {
      socket.off('matchFound');
    };
  }, [socket, user]);

  const handleLogin = (userData) => {
    setUser(userData);
  };

  const handleLogout = () => {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    setView('menu');
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (!user) {
    return <Auth onLogin={handleLogin} />;
  }

  return (
    <div className="app-container">
      <header className="app-header">
        <h1>⚔️ Multiplayer Coding Battle</h1>
        <div className="header-info">
          <span>User: {user.username}</span>
          <span className={`connection-status ${connected ? 'connected' : 'disconnected'}`}>
            {connected ? '🟢 Connected' : '🔴 Disconnected'}
          </span>
          <button onClick={handleLogout} className="btn-logout">Logout</button>
        </div>
      </header>

      <nav className="app-nav">
        <button
          className={`nav-btn ${view === 'menu' ? 'active' : ''}`}
          onClick={() => setView('menu')}
        >
          Menu
        </button>
        <button
          className={`nav-btn ${view === 'queue' ? 'active' : ''}`}
          onClick={() => setView('queue')}
        >
          Queue
        </button>
        <button
          className={`nav-btn ${view === 'contests' ? 'active' : ''}`}
          onClick={() => setView('contests')}
        >
          Contests
        </button>
      </nav>

      <main className="app-content">
        {view === 'menu' && (
          <div className="menu">
            <h2>Welcome, {user.username}!</h2>
            <p>Choose an option to get started:</p>
            <div className="menu-options">
              <button className="btn-large" onClick={() => setView('queue')}>
                🎮 Join Queue
              </button>
              <button className="btn-large" onClick={() => setView('contests')}>
                🏆 View Contests
              </button>
            </div>
          </div>
        )}
        {view === 'queue' && <Matchmaking socket={socket} user={user} />}
        {view === 'contests' && <Contests socket={socket} user={user} />}
        {view === 'battle' && matchData && (
          <Battle socket={socket} user={user} matchData={matchData} onBattleEnd={() => setView('menu')} />
        )}
      </main>
    </div>
  );
}
