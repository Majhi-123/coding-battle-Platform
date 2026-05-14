import React, { useState, useEffect } from 'react';
import '../styles/Battle.css';

export default function Battle({ socket, user, matchData, onBattleEnd }) {
  const [timeLeft, setTimeLeft] = useState(900); // 15 minutes
  const [code, setCode] = useState('');
  const [opponentCode, setOpponentCode] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((t) => {
        if (t <= 1) {
          endBattle();
          return 0;
        }
        return t - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!socket) return;

    socket.on('opponentCode', ({ code }) => {
      setOpponentCode(code);
    });

    socket.on('submissionResult', ({ by, score }) => {
      setResult({ by, score });
    });

    return () => {
      socket.off('opponentCode');
      socket.off('submissionResult');
    };
  }, [socket]);

  const handleCodeChange = (e) => {
    const newCode = e.target.value;
    setCode(newCode);
    socket?.emit('codeChange', { matchId: matchData.id, code: newCode });
  };

  const submitCode = () => {
    socket?.emit('submitCode', { matchId: matchData.id, code });
    setSubmitted(true);
  };

  const endBattle = () => {
    onBattleEnd();
  };

  const formatTime = (seconds) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <div className="battle-container">
      <div className="battle-header">
        <h2>⚔️ Battle in Progress</h2>
        <div className="battle-timer">{formatTime(timeLeft)}</div>
        <div className="opponent-info">vs {matchData.opponent?.username || 'Opponent'}</div>
      </div>

      <div className="battle-content">
        <div className="battle-editor">
          <h3>Your Code</h3>
          <textarea
            value={code}
            onChange={handleCodeChange}
            placeholder="Write your solution here..."
            disabled={submitted}
          />
          <button onClick={submitCode} disabled={submitted} className="btn-submit">
            {submitted ? 'Submitted ✓' : 'Submit Solution'}
          </button>
        </div>

        <div className="opponent-editor">
          <h3>Opponent's Code</h3>
          <textarea value={opponentCode} readOnly placeholder="Opponent's code appears here..." />
        </div>
      </div>

      {result && (
        <div className="result-banner">
          <p>{result.by} scored {result.score} points!</p>
        </div>
      )}

      <button onClick={endBattle} className="btn-end-battle">
        End Battle
      </button>
    </div>
  );
}
