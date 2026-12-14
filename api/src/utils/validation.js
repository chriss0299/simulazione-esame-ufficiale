import { HttpError } from './HttpError.js';

export const STATUSES = ['assegnato', 'completato', 'scaduto', 'annullato'];

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

function isValidText(value, max) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max;
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === value;
}

const isMissing = (value) => value === undefined || value === null || value === '';

export function today() {
  return new Intl.DateTimeFormat('sv-SE', { timeZone: 'Europe/Rome' }).format(new Date());
}

export function isValidId(value) {
  return /^[1-9]\d*$/.test(String(value));
}

export function parseId(value) {
  if (!isValidId(value)) throw new HttpError(400, 'Id non valido');
  return Number(value);
}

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

export function validateCourse({ titolo, descrizione, categoriaId, durataOre, obbligatorio }) {
  if (!isValidText(titolo, 150)) throw new HttpError(400, 'Il titolo è obbligatorio (massimo 150 caratteri)');
  if (!isMissing(descrizione) && (typeof descrizione !== 'string' || descrizione.length > 2000)) {
    throw new HttpError(400, 'La descrizione può avere al massimo 2000 caratteri');
  }
  if (!isValidId(categoriaId)) throw new HttpError(400, 'La categoria è obbligatoria');
  if (typeof durataOre !== 'number' || !(Math.round(durataOre * 10) > 0) || durataOre > 9999) {
    throw new HttpError(400, 'La durata deve essere un numero di ore maggiore di zero');
  }
  if (obbligatorio !== undefined && typeof obbligatorio !== 'boolean') {
    throw new HttpError(400, 'Il campo obbligatorio deve essere true o false');
  }
}

export const PAST_ASSIGNMENT = 'La data di assegnazione non può essere nel passato';

function validateDateOrder({ dataAssegnazione, dataScadenza, dataCompletamento }) {
  if (dataScadenza < dataAssegnazione) {
    throw new HttpError(400, 'La data di scadenza non può precedere la data di assegnazione');
  }
  if (dataCompletamento && dataCompletamento < dataAssegnazione) {
    throw new HttpError(400, 'La data di completamento non può precedere la data di assegnazione');
  }
}

export function validateNewAssignment(data) {
  if (!isValidId(data.corsoId)) throw new HttpError(400, 'Il corso è obbligatorio');
  if (!isValidId(data.studenteId)) throw new HttpError(400, 'Lo studente è obbligatorio');
  if (!isValidDate(data.dataAssegnazione)) throw new HttpError(400, 'Data di assegnazione non valida (formato AAAA-MM-GG)');
  if (data.dataAssegnazione < today()) throw new HttpError(400, PAST_ASSIGNMENT);
  if (!isValidDate(data.dataScadenza)) throw new HttpError(400, 'Data di scadenza obbligatoria (formato AAAA-MM-GG)');
  validateDateOrder(data);
}

export function validateAssignmentUpdate(data) {
  if (!isValidDate(data.dataAssegnazione)) throw new HttpError(400, 'Data di assegnazione obbligatoria (formato AAAA-MM-GG)');
  if (!isValidDate(data.dataScadenza)) throw new HttpError(400, 'Data di scadenza obbligatoria (formato AAAA-MM-GG)');
  if (!STATUSES.includes(data.stato)) throw new HttpError(400, `Lo stato deve essere uno tra: ${STATUSES.join(', ')}`);
  if (data.stato === 'scaduto') {
    throw new HttpError(400, 'Lo stato scaduto non si imposta: diventa scaduto da solo quando la scadenza è passata');
  }
  if (data.stato === 'completato') {
    if (!isValidDate(data.dataCompletamento)) {
      throw new HttpError(400, 'Per un corso completato indica la data di completamento (formato AAAA-MM-GG)');
    }
    if (data.dataCompletamento > today()) throw new HttpError(400, 'La data di completamento non può essere nel futuro');
  } else if (!isMissing(data.dataCompletamento)) {
    throw new HttpError(400, 'La data di completamento si indica solo per i corsi completati');
  }
  validateDateOrder(data);
}


function parseOptionalId(value, name) {
  if (value === undefined) return null;
  if (!isValidId(value)) throw new HttpError(400, `Il filtro ${name} deve essere un id valido`);
  return Number(value);
}

function parseOptionalDate(value, name) {
  if (value === undefined) return null;
  if (!isValidDate(value)) throw new HttpError(400, `Il filtro ${name} deve avere formato AAAA-MM-GG`);
  return value;
}

function parseOptionalMonth(value, name) {
  if (value === undefined) return null;
  if (typeof value !== 'string' || !MONTH.test(value)) throw new HttpError(400, `Il filtro ${name} deve avere formato AAAA-MM`);
  return value;
}

export function parseCourseFilters({ categoria, attivo }) {
  if (attivo !== undefined && attivo !== 'true' && attivo !== 'false') {
    throw new HttpError(400, 'Il filtro attivo deve essere true o false');
  }
  return {
    categoryId: parseOptionalId(categoria, 'categoria'),
    active: attivo === undefined ? null : attivo === 'true',
  };
}

export function parseAssignmentFilters({ stato, categoria, corso, studente, scadenzaDa, scadenzaA }) {
  if (stato !== undefined && !STATUSES.includes(stato)) {
    throw new HttpError(400, `Il filtro stato deve essere uno tra: ${STATUSES.join(', ')}`);
  }
  const filters = {
    status: stato ?? null,
    categoryId: parseOptionalId(categoria, 'categoria'),
    courseId: parseOptionalId(corso, 'corso'),
    studentId: parseOptionalId(studente, 'studente'),
    dueFrom: parseOptionalDate(scadenzaDa, 'scadenzaDa'),
    dueTo: parseOptionalDate(scadenzaA, 'scadenzaA'),
  };
  if (filters.dueFrom && filters.dueTo && filters.dueTo < filters.dueFrom) {
    throw new HttpError(400, 'Nel filtro scadenza la data finale non può precedere quella iniziale');
  }
  return filters;
}

export function parseStatisticsFilters({ mese, da, a, categoria, studente }) {
  const filters = {
    month: parseOptionalMonth(mese, 'mese'),
    from: parseOptionalMonth(da, 'da'),
    to: parseOptionalMonth(a, 'a'),
    categoryId: parseOptionalId(categoria, 'categoria'),
    studentId: parseOptionalId(studente, 'studente'),
  };
  if (filters.month && (filters.from || filters.to)) {
    throw new HttpError(400, 'Usa il filtro mese oppure il periodo (da, a), non entrambi');
  }
  if (filters.from && filters.to && filters.to < filters.from) {
    throw new HttpError(400, 'Nel periodo il mese finale non può precedere quello iniziale');
  }
  return filters;
}
