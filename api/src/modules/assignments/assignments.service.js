import * as assignmentsRepository from './assignments.repository.js';
import * as coursesRepository from '../courses/courses.repository.js';
import * as usersRepository from '../users/users.repository.js';
import { HttpError } from '../../core/utils/HttpError.js';
import { today } from '../../core/utils/validation.js';
import {
  validateNewAssignment, validateAssignmentUpdate, parseAssignmentFilters, PAST_ASSIGNMENT,
} from './assignments.validation.js';

const NOT_FOUND = 'Assegnazione non trovata';
const CHANGED = "L'assegnazione è stata modificata nel frattempo, riprova";

const isTeacher = (user) => user.role === 'docente';

async function findVisible(id, user) {
  const assignment = await assignmentsRepository.findById(id);
  if (!assignment || (!isTeacher(user) && assignment.studenteId !== user.id)) {
    throw new HttpError(404, NOT_FOUND);
  }
  return assignment;
}

export function list(query, user) {
  const filters = parseAssignmentFilters(query);
  if (!isTeacher(user)) filters.studentId = user.id;
  return assignmentsRepository.findAll(filters);
}

export function get(id, user) {
  return findVisible(id, user);
}

async function explainCreateRefusal({ courseId, studentId }) {
  const course = await coursesRepository.findById(courseId);
  if (!course) throw new HttpError(400, 'Corso inesistente');
  if (!course.attivo) throw new HttpError(400, 'Il corso non è attivo e non può essere assegnato');
  const user = await usersRepository.findById(studentId);
  if (!user) throw new HttpError(400, 'Studente inesistente');
  if (user.ruolo !== 'studente') throw new HttpError(400, 'I corsi si possono assegnare solo agli studenti');
  throw new HttpError(409, CHANGED);
}

export async function create(data) {
  const assignedDate = data.dataAssegnazione ?? today();
  validateNewAssignment({ ...data, dataAssegnazione: assignedDate });
  const assignment = {
    courseId: Number(data.corsoId),
    studentId: Number(data.studenteId),
    assignedDate,
    dueDate: data.dataScadenza,
  };

  const id = await assignmentsRepository.insertIfAllowed(assignment);
  if (!id) await explainCreateRefusal(assignment);
  return assignmentsRepository.findById(id);
}

async function explainUpdateRefusal(id, { assignedDate }) {
  const assignment = await assignmentsRepository.findById(id);
  if (!assignment) throw new HttpError(404, NOT_FOUND);
  if (assignedDate !== assignment.dataAssegnazione && assignedDate < today()) {
    throw new HttpError(400, PAST_ASSIGNMENT);
  }
  throw new HttpError(409, CHANGED);
}

export async function update(id, data) {
  validateAssignmentUpdate(data);
  const changes = {
    assignedDate: data.dataAssegnazione,
    dueDate: data.dataScadenza,
    status: data.stato,
    completedDate: data.stato === 'completato' ? data.dataCompletamento : null,
  };
  const updated = await assignmentsRepository.updateIfAllowed(id, changes);
  if (!updated) await explainUpdateRefusal(id, changes);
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
