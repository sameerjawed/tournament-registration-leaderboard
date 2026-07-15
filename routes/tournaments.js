const express = require('express');
const router = express.Router();
const {
  createTournament,
  registerPlayer,
  submitScore,
  getLeaderboard,
  getPlayerRank,
} = require('../controllers/tournamentController');

router.post('/', createTournament);
router.post('/:id/register', registerPlayer);
router.post('/:id/score', submitScore);
router.get('/:id/leaderboard', getLeaderboard);
router.get('/:id/player/:playerId', getPlayerRank);

module.exports = router;
