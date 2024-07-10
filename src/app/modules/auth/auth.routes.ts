import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './auth.controller';
import { AuthValidation } from './auth.validations';
const router = express();

router.post('/send-mail', Controller.sendMail);

router.post(
  '/',
  validateRequest(AuthValidation.authZodSchema),
  Controller.create,
); // register

router.post('/login', Controller.login); // login

router.post('/admin/login', Controller.adminLogin); // login

router.post('/change-password', Controller.changePassword); // change pasword

router.post('/forgot-password', Controller.forgetPassword); // forgot pasword

router.post('/reset-password', Controller.resetPassword);

router.get('/:id', Controller.getDataById);

router.patch('/:id', Controller.updateOneInDB);

router.delete('/:id', Controller.deleteByIdFromDB);

export const authRoutes = router;
