import { pool } from '../../core/config/db.js';

const PUBLIC_COLUMNS = 'id, nome, cognome, email, ruolo';

export async function findById(id) {
  const { rows } = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM utenti WHERE id = $1`, [id]);
  return rows[0];
}

export async function findByEmailWithHash(email) {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_COLUMNS}, password_hash FROM utenti WHERE email = $1`,
    [email]
  );
  return rows[0];
}

export async function insert({ firstName, lastName, email, passwordHash }) {
  const { rows } = await pool.query(
    `INSERT INTO utenti (nome, cognome, email, password_hash)
     VALUES ($1, $2, $3, $4)
     RETURNING ${PUBLIC_COLUMNS}`,
    [firstName, lastName, email, passwordHash]
  );
  return rows[0];
}

export async function deleteStudentWithoutAssignments(id) {
  const { rows } = await pool.query(
    `DELETE FROM utenti u
     WHERE u.id = $1 AND u.ruolo = 'studente'
       AND NOT EXISTS (SELECT 1 FROM assegnazioni_corsi a WHERE a.studente_id = u.id)
     RETURNING u.id`,
    [id]
  );
  return rows[0]?.id;
}

export async function findAllStudents() {
  const { rows } = await pool.query(
    `SELECT ${PUBLIC_COLUMNS} FROM utenti WHERE ruolo = 'studente' ORDER BY cognome, nome`
  );
  return rows;
}
