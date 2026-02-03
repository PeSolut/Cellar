'use strict';

/** @param {import('node-pg-migrate').MigrationBuilder} pgm */
exports.up = (pgm) => {
  pgm.createTable('accounts', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    connection_id: {
      type: 'uuid',
      notNull: true,
      references: 'connections',
      onDelete: 'CASCADE',
    },
    provider_account_id: {
      type: 'varchar(255)',
      notNull: true,
    },
    name: {
      type: 'varchar(255)',
      notNull: false,
    },
    type: {
      type: 'varchar(64)',
      notNull: false,
    },
    mask: {
      type: 'varchar(16)',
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

  pgm.createIndex('accounts', 'connection_id');
  pgm.createConstraint('accounts', 'accounts_connection_id_provider_account_id_key', {
    unique: ['connection_id', 'provider_account_id'],
  });
};

/** @param {import('node-pg-migrate').MigrationBuilder} pgm */
exports.down = (pgm) => {
  pgm.dropTable('accounts');
};
