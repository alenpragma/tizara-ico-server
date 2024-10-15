import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './UsdTransfer.service';

const transferToDepositWallet = catchAsync(
  async (req: Request, res: Response) => {
    const user = req.user;
    const data = req.body;

    const result = await Services.transferToDepositWalletService(user, data);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'successfully transfer to deposit wallet',
      data: result,
    });
  },
);

const transferUserToUser = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const data = req.body;

  const result = await Services.transferUserToUserService(user, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'successfully transfer',
    data: result,
  });
});

export const Controller = {
  transferToDepositWallet,
  transferUserToUser,
};
