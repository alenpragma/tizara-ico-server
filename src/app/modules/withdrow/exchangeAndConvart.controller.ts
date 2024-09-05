import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './exchangeAndConvart.service';

const exchangeToMyWallet = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const data = req.body;

  const result = await Services.exchangeToMyWalletService(user, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'successfully Exchanged to My Wallet',
    data: result,
  });
});

export const Controller = {
  exchangeToMyWallet,
};
