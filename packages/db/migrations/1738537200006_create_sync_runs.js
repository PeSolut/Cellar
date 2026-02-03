'use strict';

/** @param {import('node-pg-migrate').MigrationBuilder} pgm */
exports.up = (pgm) => {
  pgm.createTable('sync_runs', {
    id: {
      type: 'uuid',
      primaryKey: true,
      default: pgm.func('gen_random_uuid()'),
    },
    user_id: {
      type: 'uuid',
      notNull: true,
      references: 'users',
      onDelete: 'CASCADE',
    },
    started_at: {
      type: 'timestamptz',
      notNull: true,
    },
    finished_at: {
      type: 'timestamptz',
      notNull: false,
    },
    status: {
      type: 'varchar(32)',
      notNull: true,
    },
    added_count: {
      type: 'integer',
      notNull: false,
    },
    modified_count: {
      type: 'integer',
      notNull: false,
    },
    error_log: {
      type: 'text',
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

  pgm.createIndex(
    'sync_runs',
    ['user_id', { name: 'started_at', sort: 'DESC' }],
    { name: 'sync_runs_user_id_started_at_idx' }
  );
};

/** @param {import('node-pg-migrate').MigrationBuilder} pgm */
exports.down = (pgm) => {
  pgm.dropTable('sync_runs');
};
