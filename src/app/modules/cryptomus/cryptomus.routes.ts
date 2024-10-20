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
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDB,
);

// router.get(
//   '/get-user-deposit/:id',
//   // auth(ENUM_USER_ROLE.ADMIN),
//   Controller.getAllTeamDepositForAdmin,
// );

// router.get(
//   '/get-team-deposit',
//   auth(ENUM_USER_ROLE.USER),
//   Controller.getAllTeamDeposit,
// );

export const cryptomusRoutes = router;
