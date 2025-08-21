import { CookieOptions, Request, Response } from 'express';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import config from '../../../config';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './auth.service';

const registerRequest = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.registerUser(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'registration Success. Please Verify youe mail!',
    data: result,
  });
});

const sendOtp = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.resendOtp(user);
  // console.log(result, 'res');

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Successfully send OTP',
    data: result,
  });
});

const tokenVerify = catchAsync(async (req: Request, res: Response) => {
  // const token = req.headers.authorization || '';

  const user = req.user;

  const result = await Services.verifyToken(req.body, user);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User Verified Successfully',
    data: result,
  });
});

const login = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.userLogin(req.body);
  const { refreshToken } = result;

  // set refresh token into cookie
  const cookieOptions: CookieOptions = {
    secure: config.env === 'production',
    httpOnly: true,
    sameSite: config.env === 'production' ? 'none' : 'lax',
    maxAge: 15 * 24 * 60 * 60 * 1000, //  15d
  };


  res.cookie('refreshToken', refreshToken, cookieOptions);


  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'User Login Successfull',
    data: result,
  });
});

export type IRefreshTokenResponse = {
  accessToken: string;
};

const refreshToken = catchAsync(async (req: Request, res: Response) => {
  const { refreshToken } = req.cookies;

  const result = await Services.refreshToken(refreshToken);

  // set refresh token into cookie
  const cookieOptions: CookieOptions = {
    secure: config.env === 'production',
    httpOnly: true,
    sameSite: config.env === 'production' ? 'none' : 'lax',
    maxAge: 15 * 24 * 60 * 60 * 1000, //  15d
  };


  res.cookie('refreshToken', refreshToken, cookieOptions);

  sendResponse<IRefreshTokenResponse>(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'New Refresh token generated!',
    data: result,
  });

  // console.log(req.body);
});

const adminLogin = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.AdminUserLogin(req.body);
  const cookieOptions: CookieOptions = {
    secure: config.env === 'production',
    httpOnly: true,
    sameSite: config.env === 'production' ? 'none' : 'lax',
    maxAge: 15 * 24 * 60 * 60 * 1000, //  15d
  };
  res.cookie('refreshToken', refreshToken, cookieOptions);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Admin Login Successfull',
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

const forgetPassword = catchAsync(async (req, res) => {
  const userEmail = req.body;
  const result = await Services.forgetPassword(userEmail);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Reset link is generated successfully!',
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

const accessUsers = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.accessUser(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Successfully accessd user',
    data: result,
  });
});

const loginOut = catchAsync(async (req: Request, res: Response) => {

  res.clearCookie("refreshToken", {
    httpOnly: true,
    secure: config.env === "production",
    sameSite: config.env === "production" ? "none" : "lax",
  });
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Successfully login out user',
  });
});

export const Controller = {
  registerRequest,
  tokenVerify,
  sendOtp,
  refreshToken,
  login,
  adminLogin,
  changePassword,
  forgetPassword,
  resetPassword,

  // none
  getDataById,
  updateOneInDB,
  deleteByIdFromDB,
  accessUsers,
  loginOut
};
