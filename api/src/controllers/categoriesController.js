import * as categoriesService from '../services/categoriesService.js';

export async function list(req, res) {
  res.json(await categoriesService.list());
}
