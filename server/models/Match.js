import pool from '../config/database.js';

export class Match {
  static async findById(id) {
    const query = `
      SELECT * FROM matches
      WHERE id = $1
    `;
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async updateStatus(id, status) {
    const query = `
      UPDATE matches
      SET status = $1, updated_at = now()
      WHERE id = $2
      RETURNING *
    `;
    const result = await pool.query(query, [status, id]);
    return result.rows[0];
  }

  static async getActiveMatches() {
    const query = `
      SELECT * FROM matches
      WHERE status = 'active'
      ORDER BY created_at DESC
    `;
    const result = await pool.query(query);
    return result.rows;
  }

  static async getRecentMatches(userId, limit = 10) {
    const query = `
      SELECT * FROM matches
      WHERE player_1_id = $1 OR player_2_id = $1
      ORDER BY created_at DESC
      LIMIT $2
    `;
    const result = await pool.query(query, [userId, limit]);
    return result.rows;
  }
}

export default Match;
