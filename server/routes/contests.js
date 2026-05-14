import express from 'express';
import { verifyToken } from '../middleware/auth.js';
import Contest from '../models/Contest.js';

const router = express.Router();

// GET /api/contests - List all contests
router.get('/', async (req, res) => {
  try {
    const contests = await Contest.getAllWithStatus();
    res.json(contests);
  } catch (err) {
    console.error('Error fetching contests:', err);
    res.status(500).json({ error: 'Failed to fetch contests' });
  }
});

// GET /api/contests/:id - Get contest details
router.get('/:id', async (req, res) => {
  try {
    const contest = await Contest.findById(req.params.id);
    if (!contest) {
      return res.status(404).json({ error: 'Contest not found' });
    }
    res.json(contest);
  } catch (err) {
    console.error('Error fetching contest:', err);
    res.status(500).json({ error: 'Failed to fetch contest' });
  }
});

// POST /api/contests/:id/join - Join contest
router.post('/:id/join', verifyToken, async (req, res) => {
  try {
    const result = await Contest.joinContest(req.params.id, req.user.userId);
    res.status(201).json(result);
  } catch (err) {
    console.error('Error joining contest:', err);
    res.status(500).json({ error: 'Failed to join contest' });
  }
});

// GET /api/contests/:id/leaderboard - Get contest leaderboard
router.get('/:id/leaderboard', async (req, res) => {
  try {
    const leaderboard = await Contest.getLeaderboard(req.params.id);
    res.json(leaderboard);
  } catch (err) {
    console.error('Error fetching leaderboard:', err);
    res.status(500).json({ error: 'Failed to fetch leaderboard' });
  }
});

export default router;
