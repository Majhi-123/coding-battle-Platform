import Contest from '../models/Contest.js';

export class ContestService {
  constructor(redisClient, pool) {
    this.redis = redisClient;
    this.pool = pool;
    this.activeContests = new Map();
  }

  async start() {
    console.log('Contest service started');
    // Periodically check and update contest statuses
    setInterval(() => this.updateContestStatuses(), 10000);
  }

  async updateContestStatuses() {
    try {
      const active = await Contest.getActive();
      const upcoming = await Contest.getUpcoming();

      for (const contest of active) {
        if (contest.status !== 'active') {
          await Contest.updateStatus(contest.id, 'active');
          await this.redis.set(`contest:${contest.id}:status`, 'active', { EX: 86400 });
        }
      }

      for (const contest of upcoming) {
        const now = new Date();
        if (contest.start_time <= now && contest.end_time >= now) {
          await Contest.updateStatus(contest.id, 'active');
        }
      }
    } catch (err) {
      console.error('Error updating contest statuses:', err);
    }
  }

  async getContests() {
    const key = 'contests:all';
    let cached = await this.redis.get(key);

    if (cached) {
      return JSON.parse(cached);
    }

    const contests = await Contest.getAllWithStatus();
    await this.redis.set(key, JSON.stringify(contests), { EX: 30 });

    return contests;
  }

  async getContestDetails(contestId) {
    const key = `contest:${contestId}`;
    let cached = await this.redis.get(key);

    if (cached) {
      return JSON.parse(cached);
    }

    const contest = await Contest.findById(contestId);
    if (contest) {
      await this.redis.set(key, JSON.stringify(contest), { EX: 60 });
    }

    return contest;
  }

  async joinContest(contestId, userId) {
    const result = await Contest.joinContest(contestId, userId);

    const leaderboardKey = `leaderboard:${contestId}`;
    await this.redis.del(leaderboardKey); // Invalidate cache

    return result;
  }

  async getLeaderboard(contestId) {
    const key = `leaderboard:${contestId}`;
    let cached = await this.redis.get(key);

    if (cached) {
      return JSON.parse(cached);
    }

    const leaderboard = await Contest.getLeaderboard(contestId);
    await this.redis.set(key, JSON.stringify(leaderboard), { EX: 60 });

    return leaderboard;
  }

  async updateParticipantScore(contestId, userId, scoreIncrement) {
    const updated = await Contest.updateParticipantScore(contestId, userId, scoreIncrement);

    const leaderboardKey = `leaderboard:${contestId}`;
    await this.redis.del(leaderboardKey); // Invalidate cache

    return updated;
  }
}

export default ContestService;
