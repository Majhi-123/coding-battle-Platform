export const BATTLE_DURATION = 900000; // 15 minutes in milliseconds
export const MATCH_STATUS = {
  PENDING: 'pending',
  ACTIVE: 'active',
  FINISHED: 'finished',
  ABANDONED: 'abandoned',
};

export const QUEUE_CHECK_INTERVAL = 1000; // Check queue every 1 second
export const SESSION_TTL = 24 * 60 * 60; // 24 hours in seconds
export const CACHE_TTL = {
  USER_STATS: 300, // 5 minutes
  LEADERBOARD: 60, // 1 minute
  ACTIVE_CONTESTS: 30, // 30 seconds
};

export const SOCKET_EVENTS = {
  JOIN_QUEUE: 'joinQueue',
  LEAVE_QUEUE: 'leaveQueue',
  MATCH_FOUND: 'matchFound',
  START_BATTLE: 'startBattle',
  CODE_CHANGE: 'codeChange',
  OPPONENT_CODE: 'opponentCode',
  SUBMIT_CODE: 'submitCode',
  SUBMISSION_RESULT: 'submissionResult',
  BATTLE_END: 'battleEnd',
  DISCONNECT: 'disconnect',
};
