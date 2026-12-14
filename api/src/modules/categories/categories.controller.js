import * as categoriesService from './categories.service.js';

export async function list(req, res) {
  res.json(await categoriesService.list());
}
