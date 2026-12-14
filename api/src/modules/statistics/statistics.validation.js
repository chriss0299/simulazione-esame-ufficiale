import { HttpError } from '../../core/utils/HttpError.js';
import { parseOptionalId, parseOptionalMonth } from '../../core/utils/validation.js';

export function parseStatisticsFilters({ mese, da, a, categoria, studente }) {
  const filters = {
    month: parseOptionalMonth(mese, 'mese'),
    from: parseOptionalMonth(da, 'da'),
    to: parseOptionalMonth(a, 'a'),
    categoryId: parseOptionalId(categoria, 'categoria'),
    studentId: parseOptionalId(studente, 'studente'),
  };
  if (filters.month && (filters.from || filters.to)) {
    throw new HttpError(400, 'Usa il filtro mese oppure il periodo (da, a), non entrambi');
  }
  if (filters.from && filters.to && filters.to < filters.from) {
    throw new HttpError(400, 'Nel periodo il mese finale non può precedere quello iniziale');
  }
  return filters;
}
