import express from 'express';
import pool from '../config/database.js';

const router = express.Router();

// GET /api/rankings - Get global rankings
router.get('/', async (req, res) => {
  try {
    const limit = Math.min(parseInt(req.query.limit) || 100, 1000);
    const query = `
      SELECT id, username, elo_rating, total_matches, total_wins,
             ROUND(CAST(total_wins AS numeric) / NULLIF(total_matches, 0) * 100, 2) as win_rate
      FROM users
      ORDER BY elo_rating DESC
      LIMIT $1
    `;
    const result = await pool.query(query, [limit]);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching rankings:', err);
    res.status(500).json({ error: 'Failed to fetch rankings' });
  }
});

// GET /api/rankings/:userId - Get user ranking
router.get('/:userId', async (req, res) => {
  try {
    const query = `
      SELECT id, username, elo_rating, total_matches, total_wins,
             ROUND(CAST(total_wins AS numeric) / NULLIF(total_matches, 0) * 100, 2) as win_rate,
             ROW_NUMBER() OVER (ORDER BY elo_rating DESC) as rank
      FROM users
      WHERE id = $1
    `;
    const result = await pool.query(query, [req.params.userId]);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error fetching user ranking:', err);
    res.status(500).json({ error: 'Failed to fetch user ranking' });
  }
});

export default router;
