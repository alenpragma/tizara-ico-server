import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './home.service';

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

const getUserCount = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.getUserDashboardData(user!.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User Count Get successfully',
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

const finds = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.finduser();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'successfully finds',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  getwalletCount,
  getAdminPanelCount,
  finds,
  getUserCount,
};
