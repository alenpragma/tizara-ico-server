import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './depositWalletTransfer.controller';
import { DepositWalletValidation } from './depositWalletTransfer.validations';

const router = express();

router.post(
  '/transfer-deposit-wallet',
  auth(ENUM_USER_ROLE.USER),
  validateRequest(DepositWalletValidation.depositWalletWithdrawZodSchema),
  Controller.withdrawFromDepositWallet,
);

router.get(
  '/transfer-history',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.getAllDepositWalletHistoryFromDB,
);

router.patch(
  '/approve-reject/:id',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  validateRequest(
    DepositWalletValidation.depositWalletWithdrawRequestARZodSchema,
  ),
  Controller.updateToDb,
);

export const DepositWalletWithdraw = router;
