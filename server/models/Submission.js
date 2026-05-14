import pool from '../config/database.js';

export class Submission {
  static async create(matchId, userId, code, language = 'javascript', score = 0) {
    const query = `
      INSERT INTO submissions (match_id, user_id, code, language, score)
      VALUES ($1, $2, $3, $4, $5)
      RETURNING *
    `;
    const result = await pool.query(query, [matchId, userId, code, language, score]);
    return result.rows[0];
  }

  static async findByMatch(matchId) {
    const query = `
      SELECT s.*, u.username
      FROM submissions s
      JOIN users u ON s.user_id = u.id
      WHERE s.match_id = $1
      ORDER BY s.created_at DESC
    `;
    const result = await pool.query(query, [matchId]);
    return result.rows;
  }

  static async findByUser(userId, limit = 20) {
    const query = `
      SELECT s.*, m.id as match_id, u.username
      FROM submissions s
      JOIN matches m ON s.match_id = m.id
      JOIN users u ON s.user_id = u.id
      WHERE s.user_id = $1
      ORDER BY s.created_at DESC
      LIMIT $2
    `;
    const result = await pool.query(query, [userId, limit]);
    return result.rows;
  }

  static async updateScore(submissionId, score) {
    const query = `
      UPDATE submissions
      SET score = $1
      WHERE id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [score, submissionId]);
    return result.rows[0];
  }
}

export default Submission;
