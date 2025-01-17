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

router.get(
  '/user-to-user-transfers',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.getAllFromDB,
);

router.get(
  '/nftwallet-to-deposit-transfers',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  Controller.getAllNftToDepostisFromDB,
);

export const TransferAndExchangeToDeposit = router;
