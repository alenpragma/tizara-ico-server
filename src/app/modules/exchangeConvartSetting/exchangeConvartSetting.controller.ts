import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { exchangeFilterAbleFields } from './exchangeConvartSetting.constants';
import { Services } from './exchangeConvartSetting.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Exchange and Convart Settings created successfully',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getAllFromDB();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Exchange and Convart Settings get successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateRoomById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Exchange and Convart Settings update successfully',
    data: result,
  });
});

// exchage history

const getAllExchagneFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const filters = pick(req.query, exchangeFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  filters.userId = user!.id;

  const result = await Services.getAllHistoryFromDB(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Exchange history get successfully',
    data: result,
  });
});

const getAllAdminExchagneFromDB = catchAsync(
  async (req: Request, res: Response) => {
    const filters = pick(req.query, exchangeFilterAbleFields);
    const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

    const result = await Services.getAllAdminTransferHistoryFromDB(
      filters,
      options,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Admin: All Exchange history get successfully',
      data: result,
    });
  },
);

const getAllConvartFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, exchangeFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllConvartHistoryFromDB(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Convart history get successfully',
    data: result,
  });
});

const getAllAdminConvartFromDB = catchAsync(
  async (req: Request, res: Response) => {
    const filters = pick(req.query, exchangeFilterAbleFields);
    const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

    const result = await Services.getAllAdminConvartHistoryFromDB(
      filters,
      options,
    );
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Admin: All convart history get successfully',
      data: result,
    });
  },
);

export const Controller = {
  createToDb,
  getAllFromDB,
  updateOneInDB,

  getAllExchagneFromDB,
  getAllAdminExchagneFromDB,
  getAllConvartFromDB,
  getAllAdminConvartFromDB,
};
