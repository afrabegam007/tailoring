import { createApp } from './app.js';
import { env } from './config/env.js';
import { initializeDatabase } from './db/initDb.js';

async function start() {
  try {
    await initializeDatabase();
    console.log('Database schema and seed verified.');
  } catch (err) {
    console.error('Database initialization warning:', err.message);
  }

  const app = createApp();
  app.listen(process.env.PORT || 5000, '0.0.0.0', () => {
    console.log(`Ninila Designs API running on port ${env.port} (${env.nodeEnv})`);
  });
}

start();
