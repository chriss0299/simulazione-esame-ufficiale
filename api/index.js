import express from 'express';
import cors from 'cors';
import { config } from './src/core/config/env.js';
import routes, { dbErrors } from './src/routes.js';
import { notFound, errorHandler } from './src/core/middlewares/errorHandler.js';

const app = express();

app.use(cors(config.corsOrigins.length ? { origin: config.corsOrigins } : undefined));
app.use(express.json());

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

app.use('/api', routes);

app.use(notFound);
app.use(errorHandler(...dbErrors));

app.listen(config.port, () => console.log(`API su http://localhost:${config.port}`));
