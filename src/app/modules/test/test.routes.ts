import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './test.controller';
const router = express();

router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

router.patch('/:id', auth(ENUM_USER_ROLE.ADMIN), Controller.updateToRcm);

router.get('/team', auth(ENUM_USER_ROLE.USER), Controller.teamStake);

export const Test = router;
