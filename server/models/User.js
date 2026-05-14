import pool from '../config/database.js';

export class User {
  static async create(username, email, passwordHash) {
    const query = `
      INSERT INTO users (username, email, password_hash, elo_rating, total_matches, total_wins)
      VALUES ($1, $2, $3, 1200, 0, 0)
      RETURNING id, username, email, elo_rating, total_matches, total_wins, created_at
    `;
    const result = await pool.query(query, [username, email, passwordHash]);
    return result.rows[0];
  }

  static async findByUsername(username) {
    const query = 'SELECT * FROM users WHERE username = $1';
    const result = await pool.query(query, [username]);
    return result.rows[0] || null;
  }

  static async findById(id) {
    const query = 'SELECT id, username, email, elo_rating, total_matches, total_wins, created_at FROM users WHERE id = $1';
    const result = await pool.query(query, [id]);
    return result.rows[0] || null;
  }

  static async updateEloRating(userId, eloRating) {
    const query = `
      UPDATE users
      SET elo_rating = $1, updated_at = now()
      WHERE id = $2
      RETURNING elo_rating
    `;
    const result = await pool.query(query, [eloRating, userId]);
    return result.rows[0];
  }

  static async updateMatchStats(userId, won) {
    const query = `
      UPDATE users
      SET total_matches = total_matches + 1,
          total_wins = total_wins + $1,
          updated_at = now()
      WHERE id = $2
      RETURNING total_matches, total_wins
    `;
    const result = await pool.query(query, [won ? 1 : 0, userId]);
    return result.rows[0];
  }
}

export default User;
