import * as coursesService from '../services/coursesService.js';
import { parseId } from '../utils/validation.js';

export async function list(req, res) {
  res.json(await coursesService.list(req.query));
}

export async function get(req, res) {
  res.json(await coursesService.get(parseId(req.params.id)));
}

export async function create(req, res) {
  res.status(201).json(await coursesService.create(req.body ?? {}));
}

export async function update(req, res) {
  res.json(await coursesService.update(parseId(req.params.id), req.body ?? {}));
}

export async function deactivate(req, res) {
  res.json(await coursesService.setActive(parseId(req.params.id), false));
}

export async function activate(req, res) {
  res.json(await coursesService.setActive(parseId(req.params.id), true));
}

export async function remove(req, res) {
  await coursesService.remove(parseId(req.params.id));
  res.status(204).end();
}
