import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './withdraw.controller';

const router = express();

router.post('/', auth(ENUM_USER_ROLE.USER), Controller.withdrowRequest);

router.patch(
  '/update-wihdraw/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.updateWihdrawRequest,
);

router.get(
  '/get-my-withdraw-history',
  auth(ENUM_USER_ROLE.USER),
  Controller.getMyWithdrawRequest,
);

router.get(
  '/admin-get-withdraw-history',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllAdminWithdrawRequest,
);

router.patch(
  '/change-data/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.withdrowDataUpdates,
);

export const WithdrawRoute = router;
