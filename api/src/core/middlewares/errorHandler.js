import { HttpError } from '../utils/HttpError.js';

const CONFLICT_CODES = ['23505', '23001'];
const INVALID_DATA_CODES = ['23503', '23514', '23502'];
const MALFORMED_CODES = ['22001', '22003', '22P02', '22007', '22008'];

export function notFound(req, res) {
  res.status(404).json({ error: `Rotta non trovata: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(...dbErrors) {
  const conflicts = Object.assign({}, ...dbErrors.map((e) => e.conflicts));
  const invalidData = Object.assign({}, ...dbErrors.map((e) => e.invalidData));

  return (err, req, res, next) => {
    if (err instanceof HttpError) {
      return res.status(err.status).json({ error: err.message });
    }
    if (err.type === 'entity.parse.failed') {
      return res.status(400).json({ error: 'JSON non valido nel body' });
    }
    if (CONFLICT_CODES.includes(err.code)) {
      return res.status(409).json({ error: conflicts[err.constraint] ?? 'Operazione in conflitto con i dati esistenti' });
    }
    if (INVALID_DATA_CODES.includes(err.code)) {
      return res.status(400).json({ error: invalidData[err.constraint] ?? 'Dati non validi' });
    }
    if (MALFORMED_CODES.includes(err.code)) {
      return res.status(400).json({ error: 'Dati non validi' });
    }
    console.error(err);
    res.status(500).json({ error: 'Errore interno del server' });
  };
}
