import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './rcm.controller';
const router = express();

router.get(
  '/',
  // auth(ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDB,
);

router.post('/', Controller.createToDb);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.updateOneInDB,
);

export const RcmRoutes = router;
