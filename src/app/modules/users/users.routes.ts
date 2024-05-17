import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './users.controller';
import { DepositMethodValidation } from './users.validations';
const router = express();

router.get('/', auth(ENUM_USER_ROLE.ADMIN), Controller.getAllFromDB);

router.patch(
  '/:id',
  validateRequest(DepositMethodValidation.createDepositMethodZodSchema),
  Controller.updateOneInDB,
);

export const UsersRoutes = router;
