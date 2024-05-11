import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './depositRequest.controller';

const router = express.Router();

router.get(
  '/all-deposit-request',
  auth(ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDBForAdmin,
);

router.post('/', auth(ENUM_USER_ROLE.USER), Controller.create);

router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

router.patch('/:id', auth(ENUM_USER_ROLE.ADMIN), Controller.updateOneInDB);

export const DepositRequestRoutes = router;
