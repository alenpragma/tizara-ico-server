import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import transferNewIcoToNativeWallet from '../../cron/test';
import { Services } from './wallet.service';

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.getWalletById(user!.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Wallet Get successfully',
    data: result,
  });
});

const updateUserWalletById = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const data = req.body;

  const result = await Services.updateWalletById(id, data);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Wallet Update successfully',
    data: result,
  });
});

const getwalletCount = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getWalleCount();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Wallet Count Get successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateDataById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Stack update successfully',
    data: result,
  });
});

const findwallet = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.findwallet();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Max wallet successfully',
    data: result,
  });
});

const allWallet = catchAsync(async (req: Request, res: Response) => {
  const result = await transferNewIcoToNativeWallet();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'all  wallet updated',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  getwalletCount,
  updateUserWalletById,
  updateOneInDB,
  findwallet,
  allWallet,
};
