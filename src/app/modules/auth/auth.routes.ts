import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './auth.controller';
const router = express();

router.post('/', Controller.create);  // register

router.post('/login', Controller.login);  // login

router.post('/change-password', 
    auth(ENUM_USER_ROLE.ADMIN,ENUM_USER_ROLE.USER),
    Controller.changePassword);  // change pasword

router.get('/:id', Controller.getDataById);

router.patch('/:id', Controller.updateOneInDB);

router.delete('/:id', Controller.deleteByIdFromDB);

export const authRoutes = router;
