# Tournament Registration & Leaderboard System

A RESTful backend built with **Node.js**, **Express.js**, and **MongoDB (Mongoose)** that allows players to register, join tournaments, submit scores, and view leaderboards.

## Tech Stack
- Node.js + Express.js
- MongoDB with Mongoose ODM
- dotenv for environment configuration

## Project Structure
```
tournament-app/
├── config/
│   └── db.js                  # MongoDB connection
├── models/
│   ├── Player.js
│   ├── Tournament.js
│   ├── Registration.js
│   └── Score.js
├── controllers/
│   ├── playerController.js
│   └── tournamentController.js
├── routes/
│   ├── players.js
│   └── tournaments.js
├── middleware/
│   └── errorHandler.js        # Central error handling
├── utils/
│   ├── errorResponse.js       # Custom error class
│   └── leaderboard.js         # Shared ranking logic
├── server.js
├── .env.example
└── package.json
```

## Setup Instructions

1. **Clone and install dependencies**
   ```bash
   npm install
   ```

2. **Configure environment variables**
   Copy `.env.example` to `.env` and fill in your MongoDB connection string:
   ```bash
   cp .env.example .env
   ```
   ```
   PORT=5000
   MONGO_URI=mongodb+srv://<username>:<password>@<cluster-url>/tournament_db
   ```
   You can use a free [MongoDB Atlas](https://www.mongodb.com/atlas) cluster, or a local MongoDB instance (`mongodb://localhost:27017/tournament_db`).

3. **Run the server**
   ```bash
   npm run dev     # with nodemon (auto-restart)
   # or
   npm start
   ```
   Server runs at `http://localhost:5000`

## Database Schema

**Players**
| Field   | Type   | Notes            |
|---------|--------|------------------|
| name    | String | required         |
| email   | String | required, unique |
| country | String | required         |

**Tournaments**
| Field      | Type   | Notes              |
|------------|--------|--------------------|
| name       | String | required           |
| maxPlayers | Number | required, > 0      |
| createdAt  | Date   | auto (timestamps)  |

**Registrations**
| Field        | Type     | Notes                                   |
|--------------|----------|------------------------------------------|
| tournamentId | ObjectId | ref Tournament                          |
| playerId     | ObjectId | ref Player                              |
| —            | —        | compound unique index (tournamentId + playerId) prevents duplicate registration |

**Scores**
| Field        | Type     | Notes                                    |
|--------------|----------|-------------------------------------------|
| tournamentId | ObjectId | ref Tournament                           |
| playerId     | ObjectId | ref Player                               |
| score        | Number   | required, >= 0                           |
| —            | —        | compound unique index (tournamentId + playerId), so re-submission updates (upsert) instead of duplicating |

## API Endpoints

### 1. Create Player
`POST /api/players`
```bash
curl -X POST http://localhost:5000/api/players \
  -H "Content-Type: application/json" \
  -d '{"name": "Sameer", "email": "sameer@example.com", "country": "India"}'
```

### 2. Create Tournament
`POST /api/tournaments`
```bash
curl -X POST http://localhost:5000/api/tournaments \
  -H "Content-Type: application/json" \
  -d '{"name": "Summer Championship", "maxPlayers": 2}'
```

### 3. Register Player for Tournament
`POST /api/tournaments/:id/register`
```bash
curl -X POST http://localhost:5000/api/tournaments/<tournamentId>/register \
  -H "Content-Type: application/json" \
  -d '{"playerId": "<playerId>"}'
```

### 4. Submit / Update Score
`POST /api/tournaments/:id/score`
```bash
curl -X POST http://localhost:5000/api/tournaments/<tournamentId>/score \
  -H "Content-Type: application/json" \
  -d '{"playerId": "<playerId>", "score": 85}'
```
Calling this again with the same `playerId` updates the previous score instead of creating a duplicate.

### 5. Get Leaderboard
`GET /api/tournaments/:id/leaderboard`
```bash
curl http://localhost:5000/api/tournaments/<tournamentId>/leaderboard
```

### 6. Get Player Rank
`GET /api/tournaments/:id/player/:playerId`
```bash
curl http://localhost:5000/api/tournaments/<tournamentId>/player/<playerId>
```

## Error Handling
All errors return a consistent JSON shape:
```json
{ "success": false, "message": "Tournament not found" }
```
Covered cases: missing/invalid fields, player/tournament not found, tournament full, duplicate registration, duplicate email, player not registered, invalid score, invalid ObjectId.

## Notes on Design Decisions
- **Leaderboard ranking**: uses standard competition ranking — if two players tie, they get the same rank and the next rank skips accordingly (e.g. 1, 2, 2, 4).
- **Score resubmission**: implemented via Mongoose `findOneAndUpdate` with `upsert: true` on a compound unique index, so it's atomic and avoids duplicate score documents.
- **Registration capacity check**: current registration count is checked against `maxPlayers` at registration time.
