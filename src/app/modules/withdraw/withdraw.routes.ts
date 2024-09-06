import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './withdraw.controller';

const router = express();

router.post('/', auth(ENUM_USER_ROLE.USER), Controller.withdrowRequest);

router.get(
  '/admin-get-withdraw-history',
  auth(ENUM_USER_ROLE.ADMIN),
  Controller.getAllAdminWithdrawRequest,
);

router.get(
  '/get-my-withdraw-history',
  auth(ENUM_USER_ROLE.USER),
  Controller.getMyWithdrawRequest,
);

export const WithdrawRoute = router;
