import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './nftPurchase.controller';
import { NFTPurcheseValidation } from './nftPurchase.validations';
const router = express();

router.post(
  '/',
  auth(ENUM_USER_ROLE.USER),
  validateRequest(NFTPurcheseValidation.create),
  Controller.createToDb,
);

router.get('/history', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

router.get(
  '/all-purchase-history-admin',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllAdminFromDB,
);

export const NftPurchaseRoutes = router;
