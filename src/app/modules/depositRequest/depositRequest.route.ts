import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './depositRequest.controller';
import { DepositRequestValidation } from './depositRequest.validation';

const router = express.Router();

router.get(
  '/check-deposit',
  auth(ENUM_USER_ROLE.USER),
  Controller.userDepostiRequests,
);

router.get(
  '/',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.getAllFromDB,
);

// admin route
router.get(
  '/all-deposit-request',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDBForAdmin,
);
router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(DepositRequestValidation.update),
  Controller.updateOneInDB,
);

router.patch(
  '/processing/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.updateToProcessInDB,
);

// user route
// router.post(
//   '/',
//   auth(ENUM_USER_ROLE.USER),
// validateRequest(DepositRequestValidation.create),
//   Controller.create,
// );

export const DepositRequestRoutes = router;
