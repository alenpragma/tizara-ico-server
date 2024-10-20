import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './exchangeAndConvart.controller';
import { ExchangeConvartValidation } from './exchangeAndConvart.validations';

const router = express();

router.post(
  '/exchange-to-my-wallet',
  auth(ENUM_USER_ROLE.USER),
  Controller.exchangeToMyWallet,
);

router.post(
  '/convart-to-my-wallet',
  auth(ENUM_USER_ROLE.USER),
  validateRequest(ExchangeConvartValidation.convartNftToMyWalletZodSchema),
  Controller.convartToMyWallet,
);

// router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

// router.get(
//   '/admin/wallet-count',
//   auth(ENUM_USER_ROLE.ADMIN),
//   Controller.getwalletCount,
// );

// router.get('/admin/all-data', Controller.getAdminPanelCount);

// router.patch('/:id', auth(ENUM_USER_ROLE.ADMIN), Controller.updateOneInDB);

export const ExchagneAndConvartRoutes = router;
