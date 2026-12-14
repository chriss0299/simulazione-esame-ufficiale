import * as statisticsService from './statistics.service.js';

export async function academy(req, res) {
  res.json(await statisticsService.academy(req.query));
}
