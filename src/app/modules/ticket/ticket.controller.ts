import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './ticket.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.create(user, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Ticket created successfully',
    data: result,
  });
});

const createReplayToDb = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.adminReplyToTicket(user, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Ticket created successfully',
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
    message: 'Ticket retrive successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateRoomById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bridge settings update successfully',
    data: result,
  });
});

export const Controller = {
  createToDb,
  createReplayToDb,

  //
  getAllFromDB,
  updateOneInDB,
};
