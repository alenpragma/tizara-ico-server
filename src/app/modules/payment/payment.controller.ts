import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Service } from './payment.service';

const createInvoices = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const data = req.body;
  const result = await Service.createInvoice(user, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Invoice created',
    data: result,
  });
});

const ipn = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  const result = await Service.ipnService(data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'apn recived data',
    data: result,
  });
});

export const Controller = {
  createInvoices,
  ipn,
};
