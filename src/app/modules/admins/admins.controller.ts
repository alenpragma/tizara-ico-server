import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './admins.service';

const create = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.create(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Successfully Admin Created',
    data: result,
  });
});

const adminLogin = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.AdminLogin(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Successfully admin logged in',
    data: result,
  });
});

const changePassword = catchAsync(async (req, res) => {
  const id = req.params.id;
  const { ...data } = req.body;

  const result = await Services.changePassword(id, data);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Password is updated successfully!',
    data: result,
  });
});

const resetPassword = catchAsync(async (req: Request, res: Response) => {
  const token = req.headers.authorization || '';

  await Services.resetPassword(req.body, token);

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'Account recovered!',
  });
});

const findAllAdmins = catchAsync(async (req: Request, res: Response) => {
  const data = await Services.getdata();

  sendResponse(res, {
    statusCode: 200,
    success: true,
    message: 'All admins retrive successfully',
    data,
  });
});

const getProfile = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.getProfile(user?.id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Profile get Successfully',
    data: result,
  });
});

export const Controller = {
  create,
  adminLogin,
  changePassword,
  resetPassword,
  findAllAdmins,
  getProfile,
};
