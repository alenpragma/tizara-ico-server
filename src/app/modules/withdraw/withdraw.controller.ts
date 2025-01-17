import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { withdrawFilterAbleFields } from './withdraw.constants';
import { Services } from './withdraw.service';

const withdrowRequest = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const data = req.body;

  const result = await Services.withdrowRequests(user, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bridged request succcess author will confirm soon!',
    data: result,
  });
});

const updateWihdrawRequest = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;
  const data = req.body;

  const result = await Services.updateWithdrowRequests(id, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Bridged request updated',
    data: result,
  });
});

/**
 * @access ADMIN
 * /withdrow-request/admin-get-withdraw-history
 */
const getAllAdminWithdrawRequest = catchAsync(
  async (req: Request, res: Response) => {
    const filters = pick(req.query, withdrawFilterAbleFields);
    const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

    const result = await Services.getAllAdminWithdrawHistory(filters, options);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Admin: Withdrow History successfull',
      data: result,
    });
  },
);

const getMyWithdrawRequest = catchAsync(async (req: Request, res: Response) => {
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);
  const user = req.user;

  const result = await Services.getUserWithdrawHistory(user, options);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Withdraw History get successfull',
    data: result,
  });
});

const withdrowDataUpdates = catchAsync(async (req: Request, res: Response) => {
  const id = req.params.id;

  const result = await Services.withdrowDataUpdate(id, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Withdraw data changes successfull',
    data: result,
  });
});

export const Controller = {
  withdrowRequest,
  updateWihdrawRequest,
  getAllAdminWithdrawRequest,
  getMyWithdrawRequest,
  withdrowDataUpdates,
};
