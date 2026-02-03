/**
 * Sanity check: confirms that duplicate transactions for the same
 * (account_id, provider_transaction_id) are rejected by the DB.
 * Run after migrations. Requires DATABASE_URL.
 *
 * Usage: node scripts/sanity-check-dedup.js
 * Expect: "PASS: Duplicate transaction correctly rejected."
 */

const path = require('path');
require('dotenv').config({ path: path.join(__dirname, '../../../.env') });
const { Client } = require('pg');

const DATABASE_URL = process.env.DATABASE_URL;
if (!DATABASE_URL) {
  console.error('DATABASE_URL is required');
  process.exit(1);
}

async function main() {
  const client = new Client({ connectionString: DATABASE_URL });
  await client.connect();

  try {
    const userId = (await client.query(
      "INSERT INTO users (email, password_hash) VALUES ('dedup-test@example.com', 'hash') RETURNING id"
    )).rows[0].id;

    const connectionId = (await client.query(
      `INSERT INTO connections (user_id, provider, status) VALUES ($1, 'plaid', 'active') RETURNING id`,
      [userId]
    )).rows[0].id;

    const accountId = (await client.query(
      `INSERT INTO accounts (connection_id, provider_account_id, name) VALUES ($1, 'acc-1', 'Checking') RETURNING id`,
      [connectionId]
    )).rows[0].id;

    const providerTxId = 'tx-' + Date.now();
    await client.query(
      `INSERT INTO transactions (account_id, provider_transaction_id, date_posted, amount, name)
       VALUES ($1, $2, '2025-01-15', -10.50, 'Test Merchant')`,
      [accountId, providerTxId]
    );

    try {
      await client.query(
        `INSERT INTO transactions (account_id, provider_transaction_id, date_posted, amount, name)
         VALUES ($1, $2, '2025-01-15', -10.50, 'Test Merchant')`,
        [accountId, providerTxId]
      );
      console.error('FAIL: Duplicate transaction was accepted (unique constraint should have rejected it).');
      process.exit(1);
    } catch (err) {
      if (err.code === '23505') {
        console.log('PASS: Duplicate transaction correctly rejected (unique_violation).');
      } else {
        console.error('FAIL: Unexpected error:', err.message);
        process.exit(1);
      }
    }
  } finally {
    await client.query("DELETE FROM users WHERE email = 'dedup-test@example.com'");
    await client.end();
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
