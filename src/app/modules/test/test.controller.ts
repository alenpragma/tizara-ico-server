import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './test.service';
import { Services2 } from './test2.service';

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.getTeamAndStake(user);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'users get successfully',
    data: result,
  });
});

const updateToRcm = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await Services.updateOneInDB(id, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Special Rcm created successfully',
    data: result,
  });
});

const teamStake = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services2.handleStakeEvent();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'team stake',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  updateToRcm,
  teamStake,
};
