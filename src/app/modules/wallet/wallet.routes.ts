import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './wallet.controller';
import { WalletValidation } from './wallet.validations';
const router = express();

router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  validateRequest(WalletValidation.updateZodSchema),
  Controller.updateUserWalletById,
);

router.get(
  '/admin/wallet-count',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getwalletCount,
);

// router.get(
//   '/admin-max-wallet',
//   auth(ENUM_USER_ROLE.ADMIN),
//   Controller.findwallet,
// );

// upate wallet my manually
router.patch(
  '/reset/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.updateOneInDB,
);

// router.get('/all-wallet', Controller.allWallet);

export const walletRoutes = router;
