import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './specialRcm.controller';
const router = express();

router.get('/', auth(ENUM_USER_ROLE.ADMIN), Controller.getAllFromDB);

router.patch('/:id', auth(ENUM_USER_ROLE.ADMIN), Controller.updateToRcm);

export const SpecialRcm = router;
