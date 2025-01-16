import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './nftDailyRoiBonusHistory.controller';
const router = express();

router.get(
  '/all-users-roi-history',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDBForAdmin,
);

router.get(
  '/my-profit-bounty-history',
  auth(ENUM_USER_ROLE.USER),
  Controller.myProfitBountyHistory,
);

router.get(
  '/admin-profit-bounty-history',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.adminProfitBountyHistory,
);

router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

// router.post('/', auth(ENUM_USER_ROLE.USER), Controller.createToDb);
// router.patch('/:id', auth(ENUM_USER_ROLE.USER), Controller.updateOneInDB);

export const NftDailyRoiBonusHistoryRoutes = router;
