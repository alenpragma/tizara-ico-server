import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import validateRequest from '../../middlewares/validateRequest';
import { Controller } from './UsdTransfer.controller';
import { TransferValidation } from './UsdTransfer.validations';

const router = express();

router.post(
  '/nft-to-deposit-wallet',
  auth(ENUM_USER_ROLE.USER),
  validateRequest(TransferValidation.transferZodSchema),
  Controller.transferToDepositWallet,
);

router.post(
  '/user-to-user-deposit',
  auth(ENUM_USER_ROLE.USER),
  validateRequest(TransferValidation.transferToUserZodSchema),
  Controller.transferUserToUser,
);

export const TransferAndExchangeToDeposit = router;
