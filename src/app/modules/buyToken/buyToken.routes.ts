import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './buyToken.controller';
const router = express();

router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

router.get(
  '/admin-history',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDBForAdmin,
);

router.post('/', auth(ENUM_USER_ROLE.USER), Controller.createToDb);

export const BuyTokenRoute = router;
