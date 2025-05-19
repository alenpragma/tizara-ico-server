import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './rankTeam.controller';
const router = express();

// get tree 500 user

router.get(
  '/team-and-staked',
  auth(ENUM_USER_ROLE.USER),
  Controller.getAllFromDB,
);

// get all ranked users

router.get(
  '/ranked-users',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getRankedUsers,
);


router.get(
  '/my-ranked-bonus',
  auth(ENUM_USER_ROLE.USER),
  Controller.getMyRankedBonus,
);

export const RankRoutes = router;
