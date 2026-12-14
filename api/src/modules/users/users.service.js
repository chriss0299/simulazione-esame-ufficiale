import * as usersRepository from './users.repository.js';
import { HttpError } from '../../core/utils/HttpError.js';
import { hashPassword, verifyPassword } from '../../core/utils/password.js';
import { signToken } from '../../core/utils/token.js';
import { validateRegistration, validateLogin } from './users.validation.js';

const normalizeEmail = (email) => email.trim().toLowerCase();

export async function register(data) {
  validateRegistration(data);
  return usersRepository.insert({
    firstName: data.nome.trim(),
    lastName: data.cognome.trim(),
    email: normalizeEmail(data.email),
    passwordHash: await hashPassword(data.password),
  });
}

export async function login(data) {
  validateLogin(data);

  const user = await usersRepository.findByEmailWithHash(normalizeEmail(data.email));
  const passwordOk = await verifyPassword(data.password, user?.password_hash);
  if (!user || !passwordOk) throw new HttpError(401, 'Credenziali non valide');

  const { password_hash, ...publicData } = user;
  return { token: signToken(user), user: publicData };
}

export async function profile(id) {
  const user = await usersRepository.findById(id);
  if (!user) throw new HttpError(401, 'Utente non più esistente');
  return user;
}

export function listStudents() {
  return usersRepository.findAllStudents();
}

export async function removeStudent(id) {
  if (await usersRepository.deleteStudentWithoutAssignments(id)) return;

  const user = await usersRepository.findById(id);
  if (!user || user.ruolo !== 'studente') throw new HttpError(404, 'Studente non trovato');
  throw new HttpError(409, 'Lo studente ha corsi assegnati e non può essere eliminato');
}
