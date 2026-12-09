import { pool } from '../config/db.js';

export async function findAll() {
  const { rows } = await pool.query('SELECT id, nome FROM categorie ORDER BY nome');
  return rows;
}
