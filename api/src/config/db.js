import pg from 'pg';
import { config } from './env.js';

pg.types.setTypeParser(1082, (value) => value);

export const pool = new pg.Pool(
  config.db.connectionString ? config.db : { ...config.db, options: '-c timezone=Europe/Rome' }
);
