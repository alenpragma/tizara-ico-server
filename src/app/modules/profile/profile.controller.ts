import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './profile.service';

const getProfile = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.getProfile(user?.email);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Profile get Successfully',
    data: result,
  });
});

const getMyTeamFromDb = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  console.log(user, 'asaas');

  const result = await Services.getMyTeam(user?.email);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'My Team get Successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateDataById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Profle updated successfully',
    data: result,
  });
});

export const ProfileController = {
  getProfile,
  updateOneInDB,
  getMyTeamFromDb,
};
