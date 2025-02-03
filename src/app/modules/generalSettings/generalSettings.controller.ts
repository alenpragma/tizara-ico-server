import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './generalSettings.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'General settings added successfully',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getAllFromDB();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'General settings get successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'General settings Updated successfully',
    data: result,
  });
});

const storeAssets = catchAsync(async (req: Request, res: Response) => {
  const updatedData = req.body;

  const result = await Services.storeClientAssets(updatedData);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Data stored successfully',
    data: result,
  });
});

const getAssets = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getClientAssets();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'assets get successfully',
    data: result,
  });
});

export const Controller = {
  createToDb,
  getAllFromDB,
  updateOneInDB,

  //
  storeAssets,
  getAssets,
};
