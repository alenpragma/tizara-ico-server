/* eslint-disable no-undef */
import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { baseUrl } from '../../../config/constant';
import { deleteUserImage } from '../../../helpers/fileDelete';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './profile.service';

const getProfile = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.getProfile(user?.email);
  console.log(result);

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

  const processFile = async (fileKey: string, dataKey: string) => {
    const file = files?.[fileKey]?.[0];
    if (file) {
      data[dataKey] = `${baseUrl}/uploads/users/${file.filename}`;

      const existingRecord = await Services.getProfileById(id);
      const oldImageUrl = existingRecord?.[dataKey];
      if (oldImageUrl) {
        deleteUserImage(oldImageUrl);
      }
    }
  };

  await processFile('profileImage', 'profileImage');
  await processFile('nidPassFront', 'nidPassFront');
  await processFile('nidPassback', 'nidPassback');

  const newData = {
    profileImage: data.profileImage,
    nidPassFront: data.nidPassFront,
    nidPassback: data.nidPassback,
    identificationNo: data?.data?.identificationNo,
    name: data?.data?.name,
  };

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

const getByidentification = catchAsync(async (req: Request, res: Response) => {
  const identification = req.params.identification; // Correct extraction from req.params

  const result = await Services.getUserByIdentificationNo(identification);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Identification Number already exists',
    data: result,
  });
});

export const ProfileController = {
  getProfile,
  updateOneInDB,
  getMyTeamFromDb,
  updateAddressOneInDB,
  getByidentification,
};
