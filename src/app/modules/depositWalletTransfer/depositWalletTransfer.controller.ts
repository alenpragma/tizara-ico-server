import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { transferFilterAbleFields } from './depositWalletTransfer.constants';
import { Services } from './depositWalletTransfer.service';

const withdrawFromDepositWallet = catchAsync(
  async (req: Request, res: Response) => {
    const user = req.user;
    const data = req.body;

    const result = await Services.convartToDepositWalletService(user, data);

    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Request success',
      data: result,
    });
  },
);

const getAllDepositWalletHistoryFromDB = catchAsync(
  async (req: Request, res: Response) => {
    const filters = pick(req.query, transferFilterAbleFields);
    const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);
    const user = req.user;

    const result = await Services.getAllNftToDepostis(user, filters, options);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Depsoit wallet Transfer history',
      data: result,
    });
  },
);
const updateToDb = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  const { id } = req.params;

  const result = await Services.update(data, id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Successfully Update withdraw request',
    data: result,
  });
});

export const Controller = {
  withdrawFromDepositWallet,
  getAllDepositWalletHistoryFromDB,
  updateToDb,
};
