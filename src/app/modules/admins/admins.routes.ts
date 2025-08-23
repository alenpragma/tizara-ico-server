import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './admins.controller';
import { AuthValidation } from './admins.validations';
const router = express();

router.post('/create', auth(ENUM_USER_ROLE.SUPER_ADMIN), Controller.create);

router.post('/login', Controller.adminLogin);

router.post(
  '/refresh-token',
  validateRequest(AuthValidation.refreshTokenZodSchema),
  Controller.refreshToken,
);

router.patch(
  '/change-password/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  // validateRequest(AuthValidation.changePassword),
  Controller.changePassword,
);

router.get(
  '/get-all-admins',
  auth(ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.findAllAdmins,
);

router.get(
  '/profile',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getProfile,
);

export const AdminRoutes = router;
