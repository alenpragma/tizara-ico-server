import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { transferFilterAbleFields } from './UsdTransfer.constants';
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

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, transferFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllUserToUserHistoryFromDB(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User To User Transfer history',
    data: result,
  });
});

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
  transferToDepositWallet,
  transferUserToUser,

  getAllFromDB,
  getAllNftToDepostisFromDB,
};
