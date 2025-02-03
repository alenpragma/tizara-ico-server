import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './generalSettings.controller';
const router = express();

router.get(
  '/',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
  Controller.getAllFromDB,
);

router.post(
  '/',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.createToDb,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.updateOneInDB,
);

router.post(
  '/store-settings',
  // auth(ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.storeAssets,
);

router.get('/get-settings', Controller.getAssets);

export const GeneralSettingRoute = router;
