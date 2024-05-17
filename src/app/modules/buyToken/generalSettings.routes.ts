import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './generalSettings.controller';
const router = express();

router.get('/', Controller.getAllFromDB);

router.post('/', auth(ENUM_USER_ROLE.USER), Controller.createToDb);

router.patch('/:id', auth(ENUM_USER_ROLE.ADMIN), Controller.updateOneInDB);

export const BuyTokenRoute = router;
