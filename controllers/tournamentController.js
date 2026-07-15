const asyncHandler = require('express-async-handler');
const mongoose = require('mongoose');
const Tournament = require('../models/Tournament');
const Player = require('../models/Player');
const Registration = require('../models/Registration');
const Score = require('../models/Score');
const ErrorResponse = require('../utils/errorResponse');
const { getLeaderboardData } = require('../utils/leaderboard');

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

// @desc    Create a new tournament
// @route   POST /api/tournaments
// @access  Public
exports.createTournament = asyncHandler(async (req, res, next) => {
  const { name, maxPlayers } = req.body;

  if (!name || maxPlayers === undefined) {
    return next(new ErrorResponse('Please provide name and maxPlayers', 400));
  }
  if (typeof maxPlayers !== 'number' || maxPlayers <= 0) {
    return next(new ErrorResponse('maxPlayers must be a number greater than 0', 400));
  }

  const tournament = await Tournament.create({ name, maxPlayers });

  res.status(201).json({ success: true, data: tournament });
});

// @desc    Register a player for a tournament
// @route   POST /api/tournaments/:id/register
// @access  Public
exports.registerPlayer = asyncHandler(async (req, res, next) => {
  const { id: tournamentId } = req.params;
  const { playerId } = req.body;

  if (!playerId) {
    return next(new ErrorResponse('playerId is required', 400));
  }
  if (!isValidId(tournamentId) || !isValidId(playerId)) {
    return next(new ErrorResponse('Invalid tournamentId or playerId', 400));
  }

  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) return next(new ErrorResponse('Tournament not found', 404));

  const player = await Player.findById(playerId);
  if (!player) return next(new ErrorResponse('Player not found', 404));

  const alreadyRegistered = await Registration.findOne({ tournamentId, playerId });
  if (alreadyRegistered) {
    return next(new ErrorResponse('Player is already registered for this tournament', 400));
  }

  const currentCount = await Registration.countDocuments({ tournamentId });
  if (currentCount >= tournament.maxPlayers) {
    return next(new ErrorResponse('Tournament has reached its maximum capacity', 400));
  }

  const registration = await Registration.create({ tournamentId, playerId });

  res.status(201).json({ success: true, data: registration });
});

// @desc    Submit or update a player's score in a tournament
// @route   POST /api/tournaments/:id/score
// @access  Public
exports.submitScore = asyncHandler(async (req, res, next) => {
  const { id: tournamentId } = req.params;
  const { playerId, score } = req.body;

  if (!playerId || score === undefined) {
    return next(new ErrorResponse('playerId and score are required', 400));
  }
  if (!isValidId(tournamentId) || !isValidId(playerId)) {
    return next(new ErrorResponse('Invalid tournamentId or playerId', 400));
  }
  if (typeof score !== 'number' || score < 0) {
    return next(new ErrorResponse('score must be a number greater than or equal to 0', 400));
  }

  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) return next(new ErrorResponse('Tournament not found', 404));

  const registration = await Registration.findOne({ tournamentId, playerId });
  if (!registration) {
    return next(new ErrorResponse('Player is not registered for this tournament', 400));
  }

  // upsert: if a score already exists for this player+tournament, update it
  const scoreDoc = await Score.findOneAndUpdate(
    { tournamentId, playerId },
    { score },
    { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }
  );

  res.status(200).json({ success: true, data: scoreDoc });
});

// @desc    Get ranked leaderboard for a tournament
// @route   GET /api/tournaments/:id/leaderboard
// @access  Public
exports.getLeaderboard = asyncHandler(async (req, res, next) => {
  const { id: tournamentId } = req.params;

  if (!isValidId(tournamentId)) {
    return next(new ErrorResponse('Invalid tournamentId', 400));
  }

  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) return next(new ErrorResponse('Tournament not found', 404));

  const leaderboard = await getLeaderboardData(tournamentId);

  res.status(200).json({ success: true, count: leaderboard.length, data: leaderboard });
});

// @desc    Get a specific player's rank and score in a tournament
// @route   GET /api/tournaments/:id/player/:playerId
// @access  Public
exports.getPlayerRank = asyncHandler(async (req, res, next) => {
  const { id: tournamentId, playerId } = req.params;

  if (!isValidId(tournamentId) || !isValidId(playerId)) {
    return next(new ErrorResponse('Invalid tournamentId or playerId', 400));
  }

  const tournament = await Tournament.findById(tournamentId);
  if (!tournament) return next(new ErrorResponse('Tournament not found', 404));

  const registration = await Registration.findOne({ tournamentId, playerId });
  if (!registration) {
    return next(new ErrorResponse('Player is not registered for this tournament', 404));
  }

  const leaderboard = await getLeaderboardData(tournamentId);
  const entry = leaderboard.find((e) => e.playerId.toString() === playerId);

  res.status(200).json({ success: true, data: entry });
});
