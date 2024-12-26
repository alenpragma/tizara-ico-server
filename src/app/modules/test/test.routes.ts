import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './test.controller';
const router = express();

router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

// router.get('/team-stake-count', Controller.countTotalteamStake);

// router.get('/next-rank', Controller.thiredRank);

export const Test = router;
