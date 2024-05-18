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
  const result = await Services.getAllFromDB();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'get all buy token',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  console.log(req.body);

  const { id } = req.params;
  const result = await Services.updateById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'buy token update success',
    data: result,
  });
});

export const Controller = {
  createToDb,
  getAllFromDB,
  updateOneInDB,
};
