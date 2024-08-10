import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './nftPurchase.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  console.log(req.body);

  const result = await Services.create(req.body, user);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Successfully Nft Purchased',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllFromDB(user, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'My Nft Purchased data get successfully',
    data: result,
  });
});

const getAllAdminFromDB = catchAsync(async (req: Request, res: Response) => {
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllFromDBForAdmin(options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'My Nft Purchased data get successfully',
    data: result,
  });
});

export const Controller = {
  createToDb,
  getAllFromDB,
  getAllAdminFromDB,
};
