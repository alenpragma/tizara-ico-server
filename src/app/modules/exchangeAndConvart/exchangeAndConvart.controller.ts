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

const convartToMyWallet = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const data = req.body;

  const result = await Services.convartToMyWalletService(user, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'successfully Convart to My Wallet',
    data: result,
  });
});

/*
copy 

*/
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

const getwalletCount = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getWalleCount();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Wallet Count Get successfully',
    data: result,
  });
});

const getAdminPanelCount = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getAdminPanelCounts();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Wallet Count Get successfully',
    data: result,
  });
});

export const Controller = {
  exchangeToMyWallet,
  convartToMyWallet,

  //

  // copy
  getAllFromDB,
  getwalletCount,
  getAdminPanelCount,
};
