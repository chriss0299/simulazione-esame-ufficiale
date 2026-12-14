import { pool } from '../../core/config/db.js';

export async function findAll({ month, from, to, categoryId, studentId }) {
  const { rows } = await pool.query(
    `SELECT to_char(s.data_assegnazione, 'YYYY-MM') AS mese,
            cat.nome                                AS categoria,
            COUNT(*)::int                           AS "numeroAssegnazioni",
            (COUNT(*) FILTER (WHERE s.stato = 'completato'))::int AS "numeroCompletamenti",
            ROUND(100.0 * COUNT(*) FILTER (WHERE s.stato = 'completato') / COUNT(*), 2)::float8
                                                    AS "percentualeCompletamento"
     FROM assegnazioni_corsi s
     JOIN corsi c       ON c.id = s.corso_id
     JOIN categorie cat ON cat.id = c.categoria_id
     WHERE s.stato <> 'annullato'
       AND ($1::text IS NULL OR to_char(s.data_assegnazione, 'YYYY-MM') = $1)
       AND ($2::text IS NULL OR to_char(s.data_assegnazione, 'YYYY-MM') >= $2)
       AND ($3::text IS NULL OR to_char(s.data_assegnazione, 'YYYY-MM') <= $3)
       AND ($4::int  IS NULL OR c.categoria_id = $4)
       AND ($5::int  IS NULL OR s.studente_id = $5)
     GROUP BY mese, cat.nome
     ORDER BY mese, categoria`,
    [month, from, to, categoryId, studentId]
  );
  return rows;
}
