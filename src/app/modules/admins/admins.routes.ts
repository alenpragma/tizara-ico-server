import express from 'express';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './admins.controller';
import { AuthValidation } from './admins.validations';
const router = express();

router.post('/create', Controller.create);

router.post('/login', Controller.adminLogin);

router.patch(
  '/change-password/:id',
  // auth(ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(AuthValidation.changePassword),
  Controller.changePassword,
);
// router.post('/reset-password', Controller.resetPassword);

router.get('/get-all-admins', Controller.findAllAdmins);

// forgot pass
// pass change
// delete admin

export const AdminRoutes = router;
