import { v4 as uuidv4 } from 'uuid';
import { QUEUE_CHECK_INTERVAL, SESSION_TTL } from '../config/constants.js';

export class Matchmaker {
  constructor(redisClient, pool) {
    this.redis = redisClient;
    this.pool = pool;
    this.activeMatches = new Map();
    this.checkInterval = null;
  }

  async start() {
    this.checkInterval = setInterval(() => this.tryMatch(), QUEUE_CHECK_INTERVAL);
    console.log('Matchmaker started');
  }

  async stop() {
    if (this.checkInterval) {
      clearInterval(this.checkInterval);
      this.checkInterval = null;
    }
  }

  async joinQueue(userId, username) {
    const timestamp = Date.now();
    const queueKey = 'queue:random';

    await this.redis.zAdd(queueKey, {
      score: timestamp,
      member: JSON.stringify({ userId, username, joinedAt: timestamp }),
    });

    const position = await this.redis.zRank(queueKey, JSON.stringify({ userId, username, joinedAt: timestamp }));

    await this.redis.expire(queueKey, SESSION_TTL);

    return position + 1;
  }

  async leaveQueue(userId) {
    const queueKey = 'queue:random';
    const members = await this.redis.zRange(queueKey, 0, -1);

    for (const member of members) {
      const data = JSON.parse(member);
      if (data.userId === userId) {
        await this.redis.zRem(queueKey, member);
        return true;
      }
    }
    return false;
  }

  async tryMatch() {
    const queueKey = 'queue:random';
    const members = await this.redis.zRange(queueKey, 0, 1);

    if (members.length < 2) return null;

    const player1Data = JSON.parse(members[0]);
    const player2Data = JSON.parse(members[1]);

    const player1 = { id: player1Data.userId, username: player1Data.username };
    const player2 = { id: player2Data.userId, username: player2Data.username };

    const match = await this.createMatch(player1, player2);

    if (match) {
      await this.redis.zRem(queueKey, members[0]);
      await this.redis.zRem(queueKey, members[1]);
    }

    return match;
  }

  async createMatch(player1, player2) {
    try {
      const matchId = uuidv4();
      const matchKey = `match-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;

      const query = `
        INSERT INTO matches (id, match_key, player_1_id, player_2_id, status, start_time)
        VALUES ($1, $2, $3, $4, 'active', now())
        RETURNING id, match_key, player_1_id, player_2_id
      `;

      const result = await this.pool.query(query, [
        matchId,
        matchKey,
        player1.id,
        player2.id,
      ]);

      const matchData = result.rows[0];

      await this.redis.set(`activeMatch:${matchId}`, JSON.stringify({
        id: matchId,
        matchKey: matchData.match_key,
        player1: player1,
        player2: player2,
        status: 'active',
        startTime: Date.now(),
        endTime: Date.now() + 15 * 60 * 1000, // 15 minutes
      }), { EX: 1800 }); // 30 minutes TTL

      this.activeMatches.set(matchId, {
        player1Code: '',
        player2Code: '',
      });

      return {
        id: matchId,
        matchKey: matchData.match_key,
        player1,
        player2,
      };
    } catch (err) {
      console.error('Error creating match:', err);
      return null;
    }
  }

  async getMatchState(matchId) {
    const matchData = await this.redis.get(`activeMatch:${matchId}`);
    if (!matchData) return null;
    return JSON.parse(matchData);
  }

  async updateMatchState(matchId, updates) {
    const current = await this.getMatchState(matchId);
    if (!current) return null;

    const updated = { ...current, ...updates };
    await this.redis.set(`activeMatch:${matchId}`, JSON.stringify(updated), { EX: 1800 });
    return updated;
  }

  async endMatch(matchId, winnerId) {
    try {
      const matchState = await this.getMatchState(matchId);

      const query = `
        UPDATE matches
        SET status = 'finished', end_time = now(), winner_id = $1
        WHERE id = $2
        RETURNING *
      `;

      await this.pool.query(query, [winnerId, matchId]);
      await this.redis.del(`activeMatch:${matchId}`);

      this.activeMatches.delete(matchId);

      return true;
    } catch (err) {
      console.error('Error ending match:', err);
      return false;
    }
  }
}

export default Matchmaker;
