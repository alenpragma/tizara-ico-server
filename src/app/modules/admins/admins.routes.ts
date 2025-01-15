import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { AuthValidation } from '../auth/auth.validations';
import { Controller } from './admins.controller';
const router = express();

router.post('/create', Controller.create);

router.post('/login', Controller.adminLogin);

router.post(
  '/change-password',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(AuthValidation.changePassZodSchema),
  Controller.changePassword,
);

// forgot pass
// pass change
// delete admin

export const AdminRoutes = router;
