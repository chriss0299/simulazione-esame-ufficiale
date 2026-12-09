import * as coursesRepository from '../repositories/coursesRepository.js';
import { HttpError } from '../utils/HttpError.js';
import { validateCourse, parseCourseFilters } from '../utils/validation.js';

const NOT_FOUND = 'Corso non trovato';

function toSave(data) {
  validateCourse(data);
  return {
    titolo: data.titolo.trim(),
    descrizione: data.descrizione?.trim() || null,
    categoriaId: Number(data.categoriaId),
    durataOre: data.durataOre,
    obbligatorio: data.obbligatorio ?? false,
  };
}

export function list(query) {
  return coursesRepository.findAll(parseCourseFilters(query));
}

export async function get(id) {
  const course = await coursesRepository.findById(id);
  if (!course) throw new HttpError(404, NOT_FOUND);
  return course;
}

export async function create(data) {
  const id = await coursesRepository.insert(toSave(data));
  return coursesRepository.findById(id);
}

export async function update(id, data) {
  if (!await coursesRepository.update(id, toSave(data))) throw new HttpError(404, NOT_FOUND);
  return coursesRepository.findById(id);
}

export async function setActive(id, attivo) {
  if (!await coursesRepository.setActive(id, attivo)) throw new HttpError(404, NOT_FOUND);
  return coursesRepository.findById(id);
}

export async function remove(id) {
  if (!await coursesRepository.deleteById(id)) throw new HttpError(404, NOT_FOUND);
}
