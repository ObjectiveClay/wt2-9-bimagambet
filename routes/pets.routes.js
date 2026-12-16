import { Router } from 'express';
import * as pets from '../controllers/pets.controller.js';
import { validate } from '../middlewares/validate.js';
import { loadItem, formView } from '../middlewares/load-item.js';
import { petSchema, listSchema } from '../models/pet.schema.js';

const router = Router();
const form = formView('pets/form');

router.get('/', validate(listSchema, { source: 'query' }), pets.list);
router.get('/new', pets.newForm); // must be before /:id
router.post('/', form, validate(petSchema), pets.create);

router.get('/:id', loadItem, pets.show);
router.get('/:id/edit', loadItem, pets.editForm);
router.post('/:id', loadItem, form, validate(petSchema), pets.update);
router.post('/:id/delete', loadItem, pets.remove);

export default router;
