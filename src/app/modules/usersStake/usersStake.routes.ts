import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './usersStake.controller';
import { StackCoinPlanValidation } from './usersStake.validations';
const router = express();

router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

router.post(
  '/',
  auth(ENUM_USER_ROLE.USER),
  validateRequest(StackCoinPlanValidation.createZodSchema),
  Controller.createToDb,
);

router.get(
  '/admin',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllForAdmin,
);

router.get(
  '/admin-deleted',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllDeletedDataForAdmin,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.updateOneInDB,
);

router.patch(
  '/delete/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.softDelete,
);

router.patch(
  '/undo-data/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.reactivateDeletedUserStake,
);

// router.get('/stake-wallet', Controller.findwallet);

// router.post('/manual-stake', Controller.mamdfasfindwallet);

export const StakeNowRoutes = router;
