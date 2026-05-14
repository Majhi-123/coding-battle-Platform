import pool from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

export class Contest {
  static async create(name, description, startTime, endTime, maxPlayers) {
    const query = `
      INSERT INTO contests (id, name, description, start_time, end_time, max_players, status)
      VALUES ($1, $2, $3, $4, $5, $6, 'pending')
      RETURNING *
    `;
    const result = await pool.query(query, [
      uuidv4(),
      name,
      description,
      startTime,
      endTime,
      maxPlayers,
    ]);
    return result.rows[0];
  }

  static async findById(id) {
    const query = 'SELECT * FROM contests WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async getActive() {
    const query = `
      SELECT * FROM contests
      WHERE status = 'active' OR (start_time <= now() AND end_time >= now())
      ORDER BY start_time DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getUpcoming() {
    const query = `
      SELECT * FROM contests
      WHERE start_time > now()
      ORDER BY start_time ASC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getAllWithStatus() {
    const query = `
      SELECT * FROM contests
      ORDER BY start_time DESC
      LIMIT 50
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async updateStatus(id, status) {
    const query = `
      UPDATE contests
      SET status = $1, updated_at = now()
      WHERE id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [status, id]);
    return result.rows[0];
  }

  static async joinContest(contestId, userId) {
    const query = `
      INSERT INTO contest_participants (id, contest_id, user_id, score, rank)
      VALUES ($1, $2, $3, 0, NULL)
      ON CONFLICT (contest_id, user_id) DO NOTHING
      RETURNING *
    `;
    const result = await pool.query(query, [uuidv4(), contestId, userId]);
    return result.rows[0];
  }

  static async getParticipants(contestId) {
    const query = `
      SELECT cp.*, u.username, u.elo_rating
      FROM contest_participants cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.contest_id = $1
      ORDER BY cp.score DESC, cp.joined_at ASC
    `;
    const result = await pool.query(query, [contestId]);
    return result.rows;
  }

  static async getLeaderboard(contestId) {
    const query = `
      SELECT cp.*, u.username, u.elo_rating,
             ROW_NUMBER() OVER (ORDER BY cp.score DESC) as rank
      FROM contest_participants cp
      JOIN users u ON cp.user_id = u.id
      WHERE cp.contest_id = $1
      ORDER BY cp.score DESC
    `;
    const result = await pool.query(query, [contestId]);
    return result.rows;
  }

  static async updateParticipantScore(contestId, userId, scoreIncrement) {
    const query = `
      UPDATE contest_participants
      SET score = score + $1
      WHERE contest_id = $2 AND user_id = $3
      RETURNING *
    `;
    const result = await pool.query(query, [scoreIncrement, contestId, userId]);
    return result.rows[0];
  }
}

export default Contest;
