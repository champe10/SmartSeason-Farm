const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const { initDb } = require('./db/database');

async function startServer() {
  await initDb();

  const authRoutes = require('./routes/auth.routes');
  const fieldsRoutes = require('./routes/fields.routes');
  const updatesRoutes = require('./routes/updates.routes');
  const usersRoutes = require('./routes/users.routes');

  const app = express();

  app.use(
    cors({
      origin: 'http://localhost:5173',
      credentials: true,
    })
  );

  app.use(express.json());

  app.use('/api/auth', authRoutes);
  app.use('/api/fields', fieldsRoutes);
  app.use('/api/fields', updatesRoutes);
  app.use('/api/users', usersRoutes);

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', timestamp: new Date().toISOString() });
  });

  app.use((err, req, res, next) => {
    console.error(err.stack);
    res.status(500).json({ error: 'Internal server error' });
  });

  const PORT = process.env.PORT || 3001;

  app.listen(PORT, () => {
    console.log(`SmartSeason API running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
