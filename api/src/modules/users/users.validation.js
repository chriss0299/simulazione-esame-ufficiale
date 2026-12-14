import { HttpError } from '../../core/utils/HttpError.js';
import { isValidText } from '../../core/utils/validation.js';

export const dbErrors = {
  conflicts: {
    utenti_email_key: 'Email già registrata',
    fk_assegnazioni_studente: 'Lo studente ha corsi assegnati e non può essere eliminato',
  },
};

function validateEmailFormat(email) {
  if (!isValidText(email, 100) || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    throw new HttpError(400, 'Email non valida');
  }
}

function validatePassword(password) {
  if (typeof password !== 'string' || password.length < 8) {
    throw new HttpError(400, 'La password deve avere almeno 8 caratteri');
  }
  if (Buffer.byteLength(password) > 72) {
    throw new HttpError(400, 'La password può avere al massimo 72 caratteri');
  }
}

export function validateRegistration({ nome, cognome, email, password }) {
  if (!isValidText(nome, 50)) throw new HttpError(400, 'Nome obbligatorio (massimo 50 caratteri)');
  if (!isValidText(cognome, 50)) throw new HttpError(400, 'Cognome obbligatorio (massimo 50 caratteri)');
  validateEmailFormat(email);
  validatePassword(password);
}

export function validateLogin({ email, password }) {
  if (typeof email !== 'string' || typeof password !== 'string' || !email.trim() || !password) {
    throw new HttpError(400, 'Email e password sono obbligatorie');
  }
}
