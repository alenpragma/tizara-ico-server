import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './stakeCoinSettings.controller';
import { StackCoinPlanValidation } from './stakeCoinSettings.validations';
const router = express();

router.get(
  '/',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
  Controller.getAllFromDB,
);

router.post(
  '/',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(StackCoinPlanValidation.createZodSchema),
  Controller.createToDb,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(StackCoinPlanValidation.updateZodSchema),
  Controller.updateOneInDB,
);

export const StackCoinSettingsRoutes = router;
