import { HttpError } from '../utils/HttpError.js';

const CONFLICTS = {
  utenti_email_key: 'Email già registrata',
  uq_assegnazioni_aperte: 'Lo studente ha già questo corso assegnato e non ancora completato',
  fk_assegnazioni_corso: 'Il corso ha assegnazioni collegate e non può essere eliminato: puoi disattivarlo',
  fk_assegnazioni_studente: 'Lo studente ha corsi assegnati e non può essere eliminato',
};

const INVALID_DATA = {
  fk_corsi_categoria: 'Categoria inesistente',
  fk_assegnazioni_corso: 'Corso inesistente',
  fk_assegnazioni_studente: 'Studente inesistente',
  chk_corsi_titolo: 'Il titolo è obbligatorio',
  chk_corsi_durata: 'La durata deve essere maggiore di zero',
  chk_assegnazioni_scadenza: 'La data di scadenza non può precedere la data di assegnazione',
  chk_assegnazioni_completamento: 'La data di completamento non può precedere la data di assegnazione',
  chk_assegnazioni_completato_con_data: 'La data di completamento si indica solo, e sempre, per i corsi completati',
  chk_assegnazioni_scaduto_calcolato: 'Lo stato scaduto non si imposta: lo calcola il sistema',
};

const CONFLICT_CODES = ['23505', '23001'];
const INVALID_DATA_CODES = ['23503', '23514', '23502'];
const MALFORMED_CODES = ['22001', '22003', '22P02', '22007', '22008'];

export function notFound(req, res) {
  res.status(404).json({ error: `Rotta non trovata: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(err, req, res, next) {
  if (err instanceof HttpError) {
    return res.status(err.status).json({ error: err.message });
  }
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'JSON non valido nel body' });
  }
  if (CONFLICT_CODES.includes(err.code)) {
    return res.status(409).json({ error: CONFLICTS[err.constraint] ?? 'Operazione in conflitto con i dati esistenti' });
  }
  if (INVALID_DATA_CODES.includes(err.code)) {
    return res.status(400).json({ error: INVALID_DATA[err.constraint] ?? 'Dati non validi' });
  }
  if (MALFORMED_CODES.includes(err.code)) {
    return res.status(400).json({ error: 'Dati non validi' });
  }
  console.error(err);
  res.status(500).json({ error: 'Errore interno del server' });
}
