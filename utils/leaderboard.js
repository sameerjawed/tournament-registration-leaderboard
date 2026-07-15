const Registration = require('../models/Registration');
const Score = require('../models/Score');

/**
 * Builds a ranked leaderboard for a tournament.
 * - Every registered player is included (score defaults to 0 if not submitted yet)
 * - Sorted by score descending
 * - Standard competition ranking (ties share the same rank, e.g. 1,2,2,4)
 */
const getLeaderboardData = async (tournamentId) => {
  const registrations = await Registration.find({ tournamentId }).populate(
    'playerId',
    'name email country'
  );
  const scores = await Score.find({ tournamentId });

  const scoreMap = {};
  scores.forEach((s) => {
    scoreMap[s.playerId.toString()] = s.score;
  });

  const combined = registrations.map((r) => ({
    playerId: r.playerId._id,
    name: r.playerId.name,
    email: r.playerId.email,
    country: r.playerId.country,
    score: scoreMap[r.playerId._id.toString()] ?? 0,
  }));

  combined.sort((a, b) => b.score - a.score);

  let rank = 0;
  let prevScore = null;
  combined.forEach((entry, idx) => {
    if (entry.score !== prevScore) {
      rank = idx + 1;
      prevScore = entry.score;
    }
    entry.rank = rank;
  });

  return combined;
};

module.exports = { getLeaderboardData };
