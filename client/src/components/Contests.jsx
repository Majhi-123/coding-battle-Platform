import React, { useState, useEffect } from 'react';
import '../styles/Contests.css';

export default function Contests({ socket, user }) {
  const [contests, setContests] = useState([]);
  const [selectedContest, setSelectedContest] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchContests();
  }, []);

  const fetchContests = async () => {
    try {
      const response = await fetch('/api/contests');
      const data = await response.json();
      setContests(data || []);
    } catch (err) {
      console.error('Failed to fetch contests', err);
    } finally {
      setLoading(false);
    }
  };

  const joinContest = async (contestId) => {
    try {
      const response = await fetch(`/api/contests/${contestId}/join`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('token')}`,
        },
      });
      if (response.ok) {
        fetchContests();
      }
    } catch (err) {
      console.error('Failed to join contest', err);
    }
  };

  const getStatusBadge = (status) => {
    const colors = {
      pending: '#ff9800',
      active: '#4caf50',
      finished: '#9e9e9e',
    };
    return <span style={{ color: colors[status] || '#fff' }}>● {status}</span>;
  };

  if (loading) return <div className="contests-container">Loading contests...</div>;

  return (
    <div className="contests-container">
      <h2>🏆 Contests</h2>

      {contests.length === 0 ? (
        <p>No contests available</p>
      ) : (
        <div className="contests-list">
          {contests.map((contest) => (
            <div key={contest.id} className="contest-card">
              <h3>{contest.name}</h3>
              <p>{contest.description}</p>
              <div className="contest-info">
                <p>Status: {getStatusBadge(contest.status)}</p>
                <p>Max Players: {contest.max_players}</p>
                <p>Start: {new Date(contest.start_time).toLocaleString()}</p>
              </div>
              <button
                onClick={() => joinContest(contest.id)}
                className="btn-join-contest"
                disabled={contest.status !== 'pending'}
              >
                {contest.status === 'pending' ? 'Join Contest' : 'View Details'}
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
