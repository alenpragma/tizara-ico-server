import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { transferFilterAbleFields } from './TizaraTransferUsdWithdraw.constants';
import { Services } from './TizaraTransferUsdWithdraw.service';

const convartToDepositWallet = catchAsync(
  async (req: Request, res: Response) => {
    const user = req.user;
    const data = req.body;

    const result = await Services.convartToDepositWalletService(user, data);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'successfully convart to deposit wallet',
      data: result,
    });
  },
);

const getAllNftToDepostisFromDB = catchAsync(
  async (req: Request, res: Response) => {
    const filters = pick(req.query, transferFilterAbleFields);
    const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

    const result = await Services.getAllNftToDepostis(filters, options);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'NFT To depsoit Transfer history',
      data: result,
    });
  },
);

export const Controller = {
  convartToDepositWallet,

  getAllNftToDepostisFromDB,
};
