import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './transaction.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.createRooms(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rcm Settings created successfully',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.getAllFromDB(user?.email);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Transaction History get successfully',
    data: result,
  });
});

const getAllFromDBForAdmin = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ['searchTerm', 'amount', 'bonusFrom']);
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllFromDBForAdmin(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All Transaction History get successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateRoomById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Rcm Settings update successfully',
    data: result,
  });
});

export const Controller = {
  createToDb,
  getAllFromDB,
  updateOneInDB,
  getAllFromDBForAdmin,
};
