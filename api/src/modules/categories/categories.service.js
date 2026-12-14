import * as categoriesRepository from './categories.repository.js';

export function list() {
  return categoriesRepository.findAll();
}
