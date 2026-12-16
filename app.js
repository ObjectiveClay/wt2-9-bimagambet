import express from 'express';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { STUDENT } from './lib/student.js';
import { petSchema, SPECIES, SEXES, STATUSES, SORT_FIELDS } from './models/pet.schema.js';
import { logger } from './middlewares/logger.js';
import { notFound } from './middlewares/not-found.js';
import { errorHandler } from './middlewares/error-handler.js';
import pagesRouter from './routes/pages.routes.js';
import petsRouter from './routes/pets.routes.js';
import apiRouter from './routes/api.routes.js';
import calculatorRouter from './routes/calculator.routes.js';

const dirname = path.dirname(fileURLToPath(import.meta.url));
const MESSAGES = { created: 'Pet created', updated: 'Pet updated', deleted: 'Pet deleted' };

const app = express();
app.set('view engine', 'ejs');
app.set('views', path.join(dirname, 'views'));

// Available in every view
app.locals.student = STUDENT;
app.locals.petSchema = petSchema;
app.locals.enums = { SPECIES, SEXES, STATUSES, SORT_FIELDS };

// 1. parsers and static
app.use(express.urlencoded({ extended: false, limit: '10kb' }));
app.use(express.json({ limit: '10kb' }));
app.use(express.static(path.join(dirname, 'public')));

// 2. logger
app.use(logger);

// 3. routes (the message comes from a fixed list, never from raw user input)
app.use((req, res, next) => {
  res.locals.message = MESSAGES[req.query.msg] ?? null;
  next();
});
app.use('/', pagesRouter);
app.use('/pets', petsRouter);
app.use('/api', apiRouter);
app.use('/calculator', calculatorRouter);

// 4. not found, 5. error handler
app.use(notFound);
app.use(errorHandler);

export default app;
