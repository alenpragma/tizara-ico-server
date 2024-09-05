import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './withdrow.controller';

const router = express();

router.post('/', auth(ENUM_USER_ROLE.USER), Controller.withdrowRequest);

export const WithdrowRoute = router;
