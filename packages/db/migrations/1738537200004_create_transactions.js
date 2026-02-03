'use strict';

/** @param {import('node-pg-migrate').MigrationBuilder} pgm */
exports.up = (pgm) => {
  pgm.createTable('transactions', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    account_id: {
      type: 'uuid',
      notNull: true,
      references: 'accounts',
      onDelete: 'CASCADE',
    },
    provider_transaction_id: {
      type: 'varchar(255)',
      notNull: true,
    },
    date_posted: {
      type: 'date',
      notNull: true,
    },
    amount: {
      type: 'numeric(18, 4)',
      notNull: true,
    },
    name: {
      type: 'varchar(512)',
      notNull: false,
    },
    category: {
      type: 'varchar(128)',
      notNull: false,
    },
    raw_data: {
      type: 'jsonb',
      notNull: false,
    },
    hash: {
      type: 'varchar(64)',
      notNull: false,
    },
    created_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
    updated_at: {
      type: 'timestamptz',
      notNull: true,
      default: pgm.func('current_timestamp'),
    },
  });

  pgm.createIndex('transactions', ['account_id', 'date_posted']);
  pgm.createConstraint(
    'transactions',
    'transactions_account_id_provider_transaction_id_key',
    { unique: ['account_id', 'provider_transaction_id'] }
  );
};

/** @param {import('node-pg-migrate').MigrationBuilder} pgm */
exports.down = (pgm) => {
  pgm.dropTable('transactions');
};
