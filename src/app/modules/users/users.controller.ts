import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { UserFilterAbleFields } from './users.constants';
import { Services } from './users.service';

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, UserFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllFromDB(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All users get successfully',
    data: result,
  });
});

const getAllActivesUsersFromDB = catchAsync(
  async (req: Request, res: Response) => {
    const filters = pick(req.query, UserFilterAbleFields);
    const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

    const result = await Services.getAllActiveUsersFromDB(filters, options);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'All active users get successfully',
      data: result,
    });
  },
);

const getAllInAtivesUsersFromDB = catchAsync(
  async (req: Request, res: Response) => {
    const filters = pick(req.query, UserFilterAbleFields);
    const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

    const result = await Services.getAllInActiveUsersFromDB(filters, options);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'All Inactive users get successfully',
      data: result,
    });
  },
);

const getAllRcmUsersFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, UserFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllRCMUsersFromDB(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All RCM users get successfully',
    data: result,
  });
});

const getAllKycUsersFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, UserFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllKycUsersFromDB(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All KYC users get successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await Services.updateDataById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User update successfully',
    data: result,
  });
});

const chackKycRequirment = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.chackKycRequired(user!.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'KYC requirment find successfully',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  getAllActivesUsersFromDB,
  getAllInAtivesUsersFromDB,
  getAllRcmUsersFromDB,
  updateOneInDB,
  //
  getAllKycUsersFromDB,
  chackKycRequirment,
};
