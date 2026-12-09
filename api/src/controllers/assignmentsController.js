import * as assignmentsService from '../services/assignmentsService.js';
import { parseId } from '../utils/validation.js';

export async function list(req, res) {
  res.json(await assignmentsService.list(req.query, req.user));
}

export async function get(req, res) {
  res.json(await assignmentsService.get(parseId(req.params.id), req.user));
}

export async function create(req, res) {
  res.status(201).json(await assignmentsService.create(req.body ?? {}));
}

export async function update(req, res) {
  res.json(await assignmentsService.update(parseId(req.params.id), req.body ?? {}));
}

export async function complete(req, res) {
  res.json(await assignmentsService.complete(parseId(req.params.id), req.user));
}

export async function cancel(req, res) {
  res.json(await assignmentsService.cancel(parseId(req.params.id)));
}

export async function remove(req, res) {
  await assignmentsService.remove(parseId(req.params.id));
  res.status(204).end();
}
