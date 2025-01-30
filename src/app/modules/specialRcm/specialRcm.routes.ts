import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './specialRcm.controller';
const router = express();

// router.post(
//   '/get-total-team-depoit',
//   auth(ENUM_USER_ROLE.USER),
//   Controller.getLastTowMonthTotalTeamDeposit,
// );

router.post(
  '/withdraw-rcm-coin',
  auth(ENUM_USER_ROLE.USER),
  Controller.withdrawRcmWalletCoin,
);

router.get(
  '/get-team deposit',
  auth(ENUM_USER_ROLE.USER),
  Controller.getAllFromDB,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.updateToRcm,
);

router.get(
  '/last-refferer',
  auth(ENUM_USER_ROLE.USER),
  Controller.lastRefferer,
);

export const SpecialRcm = router;
