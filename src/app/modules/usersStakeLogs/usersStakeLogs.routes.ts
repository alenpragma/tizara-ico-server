import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './usersStakeLogs.controller';
const router = express();

//  stake logs
router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

router.get(
  '/admin',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllForAdmin,
);

// stake logs reword
router.get(
  '/reward-history',
  auth(ENUM_USER_ROLE.USER),
  Controller.getAlllogsReword,
);

router.get(
  '/reward-history-admin',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAlLogsForAdmin,
);

// profit bounty

router.get(
  '/admin-bounty-historys',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllAdminHisotrysFromDB,
);

router.get(
  '/my-bounty-historys',
  auth(ENUM_USER_ROLE.USER),
  Controller.getAllHisotrysFromDB,
);

router.get(
  '/count-my-downline-stake',
  auth(ENUM_USER_ROLE.USER),
  Controller.countMyDownlineStake,
);

export const StakeLogsRoutes = router;
