import * as usersService from '../services/usersService.js';
import { parseId } from '../utils/validation.js';

export async function register(req, res) {
  res.status(201).json(await usersService.register(req.body ?? {}));
}

export async function login(req, res) {
  res.json(await usersService.login(req.body ?? {}));
}

export async function profile(req, res) {
  res.json(await usersService.profile(req.user.id));
}

export async function listStudents(req, res) {
  res.json(await usersService.listStudents());
}

export async function removeStudent(req, res) {
  await usersService.removeStudent(parseId(req.params.id));
  res.status(204).end();
}
