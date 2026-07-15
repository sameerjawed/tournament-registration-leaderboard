const asyncHandler = require('express-async-handler');
const Player = require('../models/Player');
const ErrorResponse = require('../utils/errorResponse');

// @desc    Create a new player
// @route   POST /api/players
// @access  Public
exports.createPlayer = asyncHandler(async (req, res, next) => {
  const { name, email, country } = req.body;

  if (!name || !email || !country) {
    return next(new ErrorResponse('Please provide name, email and country', 400));
  }

  const existingPlayer = await Player.findOne({ email: email.toLowerCase().trim() });
  if (existingPlayer) {
    return next(new ErrorResponse('A player with this email already exists', 400));
  }

  const player = await Player.create({ name, email, country });

  res.status(201).json({ success: true, data: player });
});
