import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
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
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getMyTeam(user?.email, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'My Team get Successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = req.body;

  // const file = req?.file;
  // console.log(file);

  // // return;
  // // Construct the image URL
  // if (file) {
  //   const baseUrl = `${req.protocol}://${req.get('host')}`;
  //   const imageUrl = `${baseUrl}/uploads/${file!.filename}`;

  //   data.profileImage = imageUrl;
  // }

  const result = await Services.updateDataById(id, data);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Profle updated successfully',
    data: result,
  });
});

const updateAddressOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const data = req.body;

  const result = await Services.updateAddressById(id, data);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Address updated successfully',
    data: result,
  });
});

export const ProfileController = {
  getProfile,
  updateOneInDB,
  getMyTeamFromDb,
  updateAddressOneInDB,
};
