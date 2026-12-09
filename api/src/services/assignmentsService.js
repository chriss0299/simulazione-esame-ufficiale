import * as assignmentsRepository from '../repositories/assignmentsRepository.js';
import * as coursesRepository from '../repositories/coursesRepository.js';
import * as usersRepository from '../repositories/usersRepository.js';
import { HttpError } from '../utils/HttpError.js';
import {
  validateNewAssignment, validateAssignmentUpdate, parseAssignmentFilters, today, PAST_ASSIGNMENT,
} from '../utils/validation.js';

const NOT_FOUND = 'Assegnazione non trovata';
const CHANGED = "L'assegnazione è stata modificata nel frattempo, riprova";

const isDocente = (user) => user.role === 'docente';

async function findVisible(id, user) {
  const assignment = await assignmentsRepository.findById(id);
  if (!assignment || (!isDocente(user) && assignment.studenteId !== user.id)) {
    throw new HttpError(404, NOT_FOUND);
  }
  return assignment;
}

export function list(query, user) {
  const filters = parseAssignmentFilters(query);
  if (!isDocente(user)) filters.studenteId = user.id;
  return assignmentsRepository.findAll(filters);
}

export function get(id, user) {
  return findVisible(id, user);
}

async function explainCreateRefusal({ corsoId, studenteId }) {
  const course = await coursesRepository.findById(corsoId);
  if (!course) throw new HttpError(400, 'Corso inesistente');
  if (!course.attivo) throw new HttpError(400, 'Il corso non è attivo e non può essere assegnato');
  const user = await usersRepository.findById(studenteId);
  if (!user) throw new HttpError(400, 'Studente inesistente');
  if (user.ruolo !== 'studente') throw new HttpError(400, 'I corsi si possono assegnare solo agli studenti');
  throw new HttpError(409, CHANGED);
}

export async function create(data) {
  const assignment = {
    corsoId: data.corsoId,
    studenteId: data.studenteId,
    dataAssegnazione: data.dataAssegnazione ?? today(),
    dataScadenza: data.dataScadenza,
  };
  validateNewAssignment(assignment);
  assignment.corsoId = Number(assignment.corsoId);
  assignment.studenteId = Number(assignment.studenteId);

  const id = await assignmentsRepository.insertIfAllowed(assignment);
  if (!id) await explainCreateRefusal(assignment);
  return assignmentsRepository.findById(id);
}

async function explainUpdateRefusal(id, { dataAssegnazione }) {
  const assignment = await assignmentsRepository.findById(id);
  if (!assignment) throw new HttpError(404, NOT_FOUND);
  if (dataAssegnazione !== assignment.dataAssegnazione && dataAssegnazione < today()) {
    throw new HttpError(400, PAST_ASSIGNMENT);
  }
  throw new HttpError(409, CHANGED);
}

export async function update(id, data) {
  validateAssignmentUpdate(data);
  const updated = await assignmentsRepository.updateIfAllowed(id, {
    dataAssegnazione: data.dataAssegnazione,
    dataScadenza: data.dataScadenza,
    stato: data.stato,
    dataCompletamento: data.stato === 'completato' ? data.dataCompletamento : null,
  });
  if (!updated) await explainUpdateRefusal(id, data);
  return assignmentsRepository.findById(id);
}

export async function complete(id, user) {
  if (await assignmentsRepository.completeIfOwnOpen(id, user.id)) return assignmentsRepository.findById(id);

  const assignment = await findVisible(id, user);
  if (assignment.stato === 'completato') throw new HttpError(409, 'Il corso è già stato completato');
  if (assignment.stato === 'annullato') throw new HttpError(409, "L'assegnazione è stata annullata e non può essere completata");
  if (assignment.dataAssegnazione > today()) {
    throw new HttpError(409, `Il corso inizia il ${assignment.dataAssegnazione}: potrai completarlo da quel giorno`);
  }
  throw new HttpError(409, CHANGED);
}

export async function cancel(id) {
  if (await assignmentsRepository.cancelIfOpen(id)) return assignmentsRepository.findById(id);

  const assignment = await assignmentsRepository.findById(id);
  if (!assignment) throw new HttpError(404, NOT_FOUND);
  if (assignment.stato === 'completato') throw new HttpError(409, 'Un corso già completato non può essere annullato');
  if (assignment.stato === 'annullato') throw new HttpError(409, "L'assegnazione è già annullata");
  throw new HttpError(409, CHANGED);
}

export async function remove(id) {
  if (!await assignmentsRepository.deleteById(id)) throw new HttpError(404, NOT_FOUND);
}
