import bcrypt from 'bcrypt';

const COST = 12;

const DUMMY_HASH = bcrypt.hashSync('dummy-password', COST);

export function hashPassword(password) {
  return bcrypt.hash(password, COST);
}

export function verifyPassword(password, hash) {
  return bcrypt.compare(password, hash ?? DUMMY_HASH);
}
