import pg from 'pg';

const connectionString = process.env.DATABASE_URL || import.meta.env.DATABASE_URL;

if (!connectionString) {
  throw new Error('DATABASE_URL belum diatur di file .env');
}

export const pool = new pg.Pool({ connectionString });
