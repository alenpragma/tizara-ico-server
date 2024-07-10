import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './auth.controller';
const router = express();

router.post('/register', Controller.registerRequest); // register

router.post('/verify-token', auth(ENUM_USER_ROLE.USER), Controller.tokenVerify); // tokenVerify

router.post('/send-mail', Controller.sendMail);

router.post('/login', Controller.login); // login

router.post('/admin/login', Controller.adminLogin); // login

router.post('/change-password', Controller.changePassword); // change pasword

router.post('/forgot-password', Controller.forgetPassword); // forgot pasword

router.post('/reset-password', Controller.resetPassword);

router.get('/:id', Controller.getDataById);

router.patch('/:id', Controller.updateOneInDB);

router.delete('/:id', Controller.deleteByIdFromDB);

export const authRoutes = router;
