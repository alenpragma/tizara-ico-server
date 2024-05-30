import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './royHistory.service';

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.getAllFromDB(user!.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'ROY Bonus history get successfully',
    data: result,
  });
});

const getAllForAdmin = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.getAllForAdmin();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All ROY bonus history get successfully',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  getAllForAdmin,
};
