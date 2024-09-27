import { DepositRequest } from '@prisma/client';
import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { AcademicSemisterFilterAbleFeild } from './depositRequest.constance';
import { Services } from './depositRequest.service';

const create = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.create(req.body, user);

  sendResponse<DepositRequest>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Deposit Request Success',
    data: result,
  });
});

const userDepostiRequests = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.userDepostiRequest(user);

  sendResponse<DepositRequest>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Deposit Request Checked',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.getAllDataFromDB(user?.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All Deposit request',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await Services.updateOneInDB(id, req.body);
  console.log(result);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Deposit Request updated successfully',
    data: result,
  });
});

// for admin
const getAllFromDBForAdmin = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, AcademicSemisterFilterAbleFeild);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllDataFromDBAdmin(filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All  Deposit Request',
    data: result,
  });
});

const updateToProcessInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await Services.updateToProcessOneInDB(id, req.body);
  console.log(result);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Deposit updated To Processing successfully',
    data: result,
  });
});

export const Controller = {
  create,
  getAllFromDB,
  updateOneInDB,
  getAllFromDBForAdmin,
  updateToProcessInDB,

  // v2
  userDepostiRequests,
};
