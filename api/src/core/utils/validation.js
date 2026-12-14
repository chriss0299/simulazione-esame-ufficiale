import { HttpError } from './HttpError.js';

const MONTH = /^\d{4}-(0[1-9]|1[0-2])$/;

export function isValidText(value, max) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= max;
}

export function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
  const d = new Date(value + 'T00:00:00Z');
  return !isNaN(d) && d.toISOString().slice(0, 10) === value;
}

export const isMissing = (value) => value === undefined || value === null || value === '';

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

export function parseOptionalId(value, name) {
  if (value === undefined) return null;
  if (!isValidId(value)) throw new HttpError(400, `Il filtro ${name} deve essere un id valido`);
  return Number(value);
}

export function parseOptionalDate(value, name) {
  if (value === undefined) return null;
  if (!isValidDate(value)) throw new HttpError(400, `Il filtro ${name} deve avere formato AAAA-MM-GG`);
  return value;
}

export function parseOptionalMonth(value, name) {
  if (value === undefined) return null;
  if (typeof value !== 'string' || !MONTH.test(value)) throw new HttpError(400, `Il filtro ${name} deve avere formato AAAA-MM`);
  return value;
}
