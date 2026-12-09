import * as assignmentsRepository from '../repositories/assignmentsRepository.js';
import { parseStatisticsFilters } from '../utils/validation.js';

export function academy(query) {
  return assignmentsRepository.statistics(parseStatisticsFilters(query));
}
