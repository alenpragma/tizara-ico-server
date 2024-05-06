import express from 'express';
import { Controller } from './auth.controller';
const router = express();

router.post('/', Controller.create);

router.post('/login', Controller.login);

router.get('/:id', Controller.getDataById);
router.get('/', Controller.getAllFromDB);

router.patch('/:id', Controller.updateOneInDB);

router.delete('/:id', Controller.deleteByIdFromDB);

export const authRoutes = router;
