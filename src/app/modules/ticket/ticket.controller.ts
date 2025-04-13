import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { baseUrl } from '../../../config/constant';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './ticket.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const data = req.body;

  if (req.file) {
    data.image = `${baseUrl}/uploads/ticket/${req?.file?.filename}`;
  }
  console.log(data);

  const result = await Services.create(user, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Ticket created successfully',
    data: result,
  });
});

const createReplayToDb = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const data = req.body;
  console.log(req?.file, 'data');
  if (req.file) {
    data.image = `${baseUrl}/uploads/ticket/${req?.file?.filename}`;
  }
  console.log(data);

  const result = await Services.adminReplyToTicket(user, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Ticket replayed successfully',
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
    message: 'Tickets retrive successfully',
    data: result,
  });
});

const getByIdFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const { id } = req.params;

  const result = await Services.getByIdFromDB(user, id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Ticket retrive successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateDataById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Ticket update successfully',
    data: result,
  });
});

export const Controller = {
  createToDb,
  createReplayToDb,

  //
  getAllFromDB,
  getByIdFromDB,
  updateOneInDB,
};
