require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');
const errorHandler = require('./middleware/errorHandler');

const playerRoutes = require('./routes/players');
const tournamentRoutes = require('./routes/tournaments');

// Connect to database
connectDB();

const app = express();

app.use(express.json());

app.get('/', (req, res) => {
  res.status(200).json({ success: true, message: 'Tournament Registration & Leaderboard API is running' });
});

app.use('/api/players', playerRoutes);
app.use('/api/tournaments', tournamentRoutes);

// 404 handler for unknown routes
app.use((req, res) => {
  res.status(404).json({ success: false, message: 'Route not found' });
});

// Central error handler (must be last)
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
