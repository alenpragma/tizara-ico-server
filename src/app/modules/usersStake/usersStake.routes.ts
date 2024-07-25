import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './usersStake.controller';
const router = express();

router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

router.post('/', auth(ENUM_USER_ROLE.USER), Controller.createToDb);

// router.patch('/:id', Controller.updateOneInDB);

router.get('/admin', auth(ENUM_USER_ROLE.ADMIN), Controller.getAllForAdmin);

export const StakeNowRoutes = router;
