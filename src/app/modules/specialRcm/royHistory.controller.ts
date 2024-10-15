import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './specialRcm.service';

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllFromDB(user!.id, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'ROY Bonus history get successfully',
    data: result,
  });
});

const updateToRcm = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.updateOneInDB(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Special Rcm created successfully',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  updateToRcm,
};
