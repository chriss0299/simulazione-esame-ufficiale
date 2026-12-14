import * as statisticsRepository from './statistics.repository.js';
import { parseStatisticsFilters } from './statistics.validation.js';

export function academy(query) {
  return statisticsRepository.findAll(parseStatisticsFilters(query));
}
