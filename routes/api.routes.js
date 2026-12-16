import { Router } from 'express';
import * as pets from '../controllers/pets.controller.js';
import * as calculator from '../controllers/calculator.controller.js';
import { validate } from '../middlewares/validate.js';
import { loadItem } from '../middlewares/load-item.js';
import { listSchema } from '../models/pet.schema.js';

const router = Router();

router.get('/pets', validate(listSchema, { source: 'query' }), pets.apiList);
router.get('/pets/:id', loadItem, pets.apiShow);
router.get('/calculate', calculator.api);

export default router;
