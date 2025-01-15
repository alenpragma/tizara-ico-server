import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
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
  const { ...data } = req.body;
  const user = req.user;

  const result = await Services.changePassword(user as JwtPayload, data);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Password is updated successfully!',
    data: result,
  });
});

export const Controller = {
  create,
  adminLogin,
  changePassword,
};
