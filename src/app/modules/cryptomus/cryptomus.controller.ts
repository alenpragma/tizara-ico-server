import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { depositsFilterAbleFields } from './cryptomus.constants';
import { Services } from './cryptomus.service';

const createPayment2 = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.createPaymentForUser(user, req.body);
  console.log(result);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Payment create successfully',
    data: result,
  });
});

const ipn = catchAsync(async (req: Request, res: Response) => {
  console.log(req, 'ipn req');

  const result = await Services.iPn(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Payment create successfully',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, depositsFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllFromDB(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Deposit Method get successfully',
    data: result,
  });
});

export const Controller = {
  createPayment2,
  ipn,

  getAllFromDB,
};
