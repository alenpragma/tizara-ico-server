import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './exchangeConvartSetting.controller';
const router = express();

router.get(
  '/get-exchagne-history',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
  Controller.getAllExchagneFromDB,
);

router.get(
  '/admin-get-exchagne-history',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllAdminExchagneFromDB,
);

router.get(
  '/get-convart-history',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
  Controller.getAllConvartFromDB,
);

router.get(
  '/admin-get-convart-history',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllAdminConvartFromDB,
);

router.get('/', Controller.getAllFromDB);

router.post('/', auth(ENUM_USER_ROLE.ADMIN), Controller.createToDb);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.updateOneInDB,
);

export const ExchangeConvartSettingRoutes = router;
