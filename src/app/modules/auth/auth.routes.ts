import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './auth.controller';
import { AuthValidation } from './auth.validations';
const router = express();

router.post('/register', Controller.registerRequest); // register

router.post('/verify-token', auth(ENUM_USER_ROLE.USER), Controller.tokenVerify); // tokenVerify

router.post('/resend-otp', auth(ENUM_USER_ROLE.USER), Controller.sendOtp);

router.post('/login', Controller.login); // login
router.post('/log-out', Controller.loginOut); // login

router.post(
  '/refresh-token',
  validateRequest(AuthValidation.refreshTokenZodSchema),
  Controller.refreshToken,
);

router.post('/user-login', Controller.accessUsers); // login

router.post('/admin/login', Controller.adminLogin); // login

router.post(
  '/change-password',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN),
  validateRequest(AuthValidation.changePassZodSchema),
  Controller.changePassword,
);

router.post('/forgot-password', Controller.forgetPassword); // forgot pasword

router.post('/reset-password', Controller.resetPassword);

router.get('/:id', Controller.getDataById);

router.patch('/:id', Controller.updateOneInDB);

router.delete('/:id', Controller.deleteByIdFromDB);

export const authRoutes = router;
