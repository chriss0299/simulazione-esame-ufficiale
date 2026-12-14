import { pool } from '../../core/config/db.js';

const SELECT_COURSES = `
  SELECT c.id, c.titolo, c.descrizione,
         c.categoria_id AS "categoriaId", cat.nome AS categoria,
         c.durata_ore::float8 AS "durataOre", c.obbligatorio, c.attivo
  FROM corsi c
  JOIN categorie cat ON cat.id = c.categoria_id`;

export async function findAll({ categoryId, active }) {
  const { rows } = await pool.query(
    `${SELECT_COURSES}
     WHERE ($1::int IS NULL OR c.categoria_id = $1)
       AND ($2::boolean IS NULL OR c.attivo = $2)
     ORDER BY c.titolo`,
    [categoryId, active]
  );
  return rows;
}

export async function findById(id) {
  const { rows } = await pool.query(`${SELECT_COURSES} WHERE c.id = $1`, [id]);
  return rows[0];
}

export async function insert({ title, description, categoryId, durationHours, mandatory }) {
  const { rows } = await pool.query(
    `INSERT INTO corsi (titolo, descrizione, categoria_id, durata_ore, obbligatorio)
     VALUES ($1, $2, $3, $4, $5)
     RETURNING id`,
    [title, description, categoryId, durationHours, mandatory]
  );
  return rows[0].id;
}

export async function update(id, { title, description, categoryId, durationHours, mandatory }) {
  const { rows } = await pool.query(
    `UPDATE corsi
     SET titolo = $2, descrizione = $3, categoria_id = $4, durata_ore = $5, obbligatorio = $6
     WHERE id = $1
     RETURNING id`,
    [id, title, description, categoryId, durationHours, mandatory]
  );
  return rows[0]?.id;
}

export async function setActive(id, active) {
  const { rows } = await pool.query('UPDATE corsi SET attivo = $2 WHERE id = $1 RETURNING id', [id, active]);
  return rows[0]?.id;
}

export async function deleteById(id) {
  const { rows } = await pool.query('DELETE FROM corsi WHERE id = $1 RETURNING id', [id]);
  return rows[0]?.id;
}
