import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './TizaraTransferUsdWithdraw.controller';
import { TransferValidation } from './TizaraTransferUsdWithdraw.validations';

const router = express();

router.post(
  '/convart-to-usd',
  auth(ENUM_USER_ROLE.USER),
  validateRequest(TransferValidation.transferZodSchema),
  Controller.convartToDepositWallet,
);

router.get(
  '/nftwallet-to-deposit-transfers',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.getAllNftToDepostisFromDB,
);

export const TizaraMyWalletTransferAndUsdWithdraw = router;
