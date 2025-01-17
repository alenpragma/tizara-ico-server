import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './profitBountySettings.controller';
import { BonusBountySettingsValidation } from './profitBountySettings.validations';
const router = express();

router.get(
  '/settings',
  // auth(ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDB,
);

router.post(
  '/settings',
  validateRequest(BonusBountySettingsValidation.createZodSchema),
  Controller.createToDb,
);

router.patch(
  '/settings/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(BonusBountySettingsValidation.updateZodSchema),
  Controller.updateOneInDB,
);

export const NftProfitBountySettingsRoutes = router;
