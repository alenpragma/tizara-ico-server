import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { buyTokenHistoryFilterAbleFields } from './buyToken.constants';
import { Services } from './buyToken.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.create(req.body, user?.id);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Ssuccessfully Buy Token',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req?.user;
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllFromDB(user, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'get my buy token history',
    data: result,
  });
});

export type IDepositMethodFilterRequest = {
  searchTerm?: string | undefined;
  paymentMethod?: string | undefined;
  network?: string | undefined;
  walletNo?: string | undefined;
};

const getAllFromDBForAdmin = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, buyTokenHistoryFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllFromDBForAdmin(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'get all users buy token hstory',
    data: result,
  });
});

export const Controller = {
  createToDb,
  getAllFromDB,
  getAllFromDBForAdmin,
};
