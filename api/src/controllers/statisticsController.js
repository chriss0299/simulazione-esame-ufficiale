import * as statisticsService from '../services/statisticsService.js';

export async function academy(req, res) {
  res.json(await statisticsService.academy(req.query));
}
