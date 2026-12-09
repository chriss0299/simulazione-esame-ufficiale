import * as categoriesRepository from '../repositories/categoriesRepository.js';

export function list() {
  return categoriesRepository.findAll();
}
