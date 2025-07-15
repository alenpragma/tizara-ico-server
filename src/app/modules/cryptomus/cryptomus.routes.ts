import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './cryptomus.controller';
const router = express();

router.post(
  '/create-payment',
  auth(ENUM_USER_ROLE.USER),
  Controller.createPayment2,
);

router.post('/ipn', Controller.ipn);

router.get(
  '/get-my-depsit',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.getAllFromDB,
);


//  udapte status by admin
router.patch(
  '/udpate-payment-status/:id',
  auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.updatePaymentStatus,
);

// router.get('/get-user-deposit/:id', Controller.getAllTeamDepositForAdmin);

router.get(
  '/get-team-deposit',
  auth(ENUM_USER_ROLE.USER),
  Controller.getAllTeamDeposit,
);

export const cryptomusRoutes = router;
