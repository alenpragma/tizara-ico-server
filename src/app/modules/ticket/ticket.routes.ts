import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './ticket.controller';
import { TicketValidation } from './ticket.validations';
const router = express();

router.post('/create', auth(ENUM_USER_ROLE.USER), Controller.createToDb);

router.post(
  '/create-replay',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN),
  validateRequest(TicketValidation.createZodSchema),
  Controller.createReplayToDb,
);

router.get(
  '/',
  auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
  Controller.getAllFromDB,
);

router.patch('/:id', auth(ENUM_USER_ROLE.ADMIN), Controller.updateOneInDB);

export const TicketRoutes = router;
