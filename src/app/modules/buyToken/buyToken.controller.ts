import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './buyToken.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.create(req.body, user?.id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Ssuccessfully Buy Token',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.getAllFromDB(user?.userId);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'get my buy token history',
    data: result,
  });
});

const getAllFromDBForAdmin = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.getAllFromDBForAdmin();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'get all users buy token hstory',
    data: result,
  });
});

export const Controller = {
  createToDb,
  getAllFromDB,
  getAllFromDBForAdmin,
};
