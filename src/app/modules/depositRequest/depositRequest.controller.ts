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
    message: 'Deposit request success',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, AcademicSemisterFilterAbleFeild);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllDataFromDB(filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All Academic Semester',
    data: result.data,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateOneInDB(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Academic Semster updated successfully',
    data: result,
  });
});

// for admin
const getAllFromDBForAdmin = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, AcademicSemisterFilterAbleFeild);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllDataFromDB(filters, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All Academic Semester',
    data: result.data,
  });
});

export const Controller = {
  create,
  getAllFromDB,
  updateOneInDB,
  getAllFromDBForAdmin,
};
