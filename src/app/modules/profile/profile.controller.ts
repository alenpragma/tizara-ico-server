/* eslint-disable no-undef */
import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { deleteProfile } from '../../../helpers/fileDelete';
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

type MulterRequest = {
  files?: {
    [fieldname: string]: Express.Multer.File[];
  };
} & Request;

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const multerReq = req as MulterRequest;
  const { id } = multerReq.params;

  const data = multerReq.body;
  const files = multerReq.files;

  const baseUrl = `${multerReq.protocol}://${multerReq.get('host')}`;

  const processFile = async (fileKey: string, dataKey: string) => {
    const file = files?.[fileKey]?.[0];
    if (file) {
      data[dataKey] = `${baseUrl}/uploads/users/${file.filename}`;

      const existingRecord = await Services.getProfileById(id);
      const oldImageUrl = existingRecord?.[dataKey];
      // const oldPassUrl = existingRecord?.[dataKey];

      if (oldImageUrl) {
        deleteProfile(oldImageUrl);
      }
      // if (oldPassUrl) {
      //   deleteProfile(oldPassUrl);
      // }
    }
  };

  await processFile('profile', 'profileImage');
  await processFile('nidPassFront', 'nidPassFront');
  await processFile('nidPassback', 'nidPassback');

  console.log(data, 'profile');
  const newData = {
    ...data.data,
    profileImage: data.profileImage,
    nidPassFront: data.nidPassFront,
  };
  console.log(newData);

  const result = await Services.updateDataById(id, newData);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Profile updated successfully',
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
