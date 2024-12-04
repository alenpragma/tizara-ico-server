import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './popupModal.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'pop up created successfully',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getAllFromDB();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'pop up settings get successfully',
    data: result,
  });
});

const getAllAdminsDataFromDB = catchAsync(
  async (req: Request, res: Response) => {
    const result = await Services.getAdminsFromDB();
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'admin pop up settings get successfully',
      data: result,
    });
  },
);

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateDataById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'pop up settings update successfully',
    data: result,
  });
});

export const Controller = {
  createToDb,
  getAllFromDB,
  getAllAdminsDataFromDB,
  updateOneInDB,
};
