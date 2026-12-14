import { pool } from '../../core/config/db.js';

const SELECT_ASSIGNMENTS = `
  SELECT a.id,
         a.corso_id AS "corsoId", c.titolo AS corso, c.descrizione,
         c.categoria_id AS "categoriaId", cat.nome AS categoria,
         c.durata_ore::float8 AS "durataOre", c.obbligatorio,
         a.studente_id AS "studenteId", u.nome || ' ' || u.cognome AS studente,
         a.data_assegnazione AS "dataAssegnazione", a.data_scadenza AS "dataScadenza",
         a.stato, a.data_completamento AS "dataCompletamento"
  FROM v_assegnazioni a
  JOIN corsi c       ON c.id = a.corso_id
  JOIN categorie cat ON cat.id = c.categoria_id
  JOIN utenti u      ON u.id = a.studente_id`;

export async function findAll({ studentId, status, categoryId, courseId, dueFrom, dueTo }) {
  const { rows } = await pool.query(
    `${SELECT_ASSIGNMENTS}
     WHERE ($1::int IS NULL OR a.studente_id = $1)
       AND ($2::stato_assegnazione IS NULL OR a.stato = $2)
       AND ($3::int IS NULL OR c.categoria_id = $3)
       AND ($4::int IS NULL OR a.corso_id = $4)
       AND ($5::date IS NULL OR a.data_scadenza >= $5)
       AND ($6::date IS NULL OR a.data_scadenza <= $6)
     ORDER BY a.data_assegnazione DESC, a.id DESC`,
    [studentId, status, categoryId, courseId, dueFrom, dueTo]
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(`${SELECT_ASSIGNMENTS} WHERE a.id = $1`, [id]);
  return rows[0];
}

export async function insertIfAllowed({ courseId, studentId, assignedDate, dueDate }) {
  const { rows } = await pool.query(
    `INSERT INTO assegnazioni_corsi (corso_id, studente_id, data_assegnazione, data_scadenza)
     SELECT $1::int, $2::int, $3::date, $4::date
     WHERE EXISTS (SELECT 1 FROM corsi WHERE id = $1 AND attivo)
       AND EXISTS (SELECT 1 FROM utenti WHERE id = $2 AND ruolo = 'studente')
     RETURNING id`,
    [courseId, studentId, assignedDate, dueDate]
  );
  return rows[0]?.id;
}

export async function updateIfAllowed(id, { assignedDate, dueDate, status, completedDate }) {
  const { rows } = await pool.query(
    `UPDATE assegnazioni_corsi
     SET data_assegnazione = $2, data_scadenza = $3, stato = $4, data_completamento = $5
     WHERE id = $1 AND (data_assegnazione = $2::date OR $2::date >= CURRENT_DATE)
     RETURNING id`,
    [id, assignedDate, dueDate, status, completedDate]
  );
  return rows[0]?.id;
}

export async function completeIfOwnOpen(id, studentId) {
  const { rows } = await pool.query(
    `UPDATE assegnazioni_corsi
     SET stato = 'completato', data_completamento = CURRENT_DATE
     WHERE id = $1 AND studente_id = $2 AND stato = 'assegnato' AND data_assegnazione <= CURRENT_DATE
     RETURNING id`,
    [id, studentId]
  );
  return rows[0]?.id;
}

export async function cancelIfOpen(id) {
  const { rows } = await pool.query(
    `UPDATE assegnazioni_corsi SET stato = 'annullato' WHERE id = $1 AND stato = 'assegnato' RETURNING id`,
    [id]
  );
  return rows[0]?.id;
}

export async function deleteById(id) {
  const { rows } = await pool.query('DELETE FROM assegnazioni_corsi WHERE id = $1 RETURNING id', [id]);
  return rows[0]?.id;
}
