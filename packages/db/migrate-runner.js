/**
 * Loads .env from repo root so DATABASE_URL is set when running migrations from packages/db.
 * Usage: node migrate-runner.js up | down
 */
const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../.env') });

const migrate = require('node-pg-migrate').default;
const direction = process.argv[2] === 'down' ? 'down' : 'up';

migrate({
  databaseUrl: process.env.DATABASE_URL,
  dir: path.join(__dirname, 'migrations'),
  direction,
  count: direction === 'down' ? 1 : Infinity,
})
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
