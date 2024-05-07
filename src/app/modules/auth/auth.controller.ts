import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { roomFilterableFields } from './auth.constants';
import { Services } from './auth.service';

const create = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.create(req.body);

  // eslint-disable-next-line no-unused-vars
  const { password, ...userDataWithoutPassword } = result.user;

  const data = {
    userDataWithoutPassword,
    token: result.token,
  };
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User Register Successfully',
    data: data,
  });
});

const login = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.userLogin(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User Login Successfully',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, roomFilterableFields);
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);
  const result = await Services.getAllFromDB(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User Retrive successfully',
    meta: result.meta,
    data: result.data,
  });
});

const getDataById = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getDataById(req.params.id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User get Successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateDataById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User updated successfully',
    data: result,
  });
});

const deleteByIdFromDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.deleteDataById(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User delete successfully',
    data: result,
  });
});

export const Controller = {
  create,
  login,
  getAllFromDB,
  getDataById,
  updateOneInDB,
  deleteByIdFromDB,
};
