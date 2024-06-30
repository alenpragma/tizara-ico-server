import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './depositMethod.controller';
import { DepositMethodValidation } from './depositMethod.validations';
const router = express();

router.get(
  '/',
  // auth(ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDB,
);

router.post(
  '/',
  // auth(ENUM_USER_ROLE.ADMIN),
  validateRequest(DepositMethodValidation.createDepositMethodZodSchema),
  Controller.createToDb,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.ADMIN),
  validateRequest(DepositMethodValidation.updateDepositMethodZodSchema),
  Controller.updateOneInDB,
);

export const DepositMethodRoutes = router;
