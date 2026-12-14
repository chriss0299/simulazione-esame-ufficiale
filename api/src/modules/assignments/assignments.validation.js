import { HttpError } from '../../core/utils/HttpError.js';
import {
  isValidId, isValidDate, isMissing, today, parseOptionalId, parseOptionalDate,
} from '../../core/utils/validation.js';

export const STATUSES = ['assegnato', 'completato', 'scaduto', 'annullato'];

export const PAST_ASSIGNMENT = 'La data di assegnazione non può essere nel passato';

export const dbErrors = {
  conflicts: {
    uq_assegnazioni_aperte: 'Lo studente ha già questo corso assegnato e non ancora completato',
  },
  invalidData: {
    fk_assegnazioni_corso: 'Corso inesistente',
    fk_assegnazioni_studente: 'Studente inesistente',
    chk_assegnazioni_scadenza: 'La data di scadenza non può precedere la data di assegnazione',
    chk_assegnazioni_completamento: 'La data di completamento non può precedere la data di assegnazione',
    chk_assegnazioni_completato_con_data: 'La data di completamento si indica solo, e sempre, per i corsi completati',
    chk_assegnazioni_scaduto_calcolato: 'Lo stato scaduto non si imposta: lo calcola il sistema',
  },
};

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
