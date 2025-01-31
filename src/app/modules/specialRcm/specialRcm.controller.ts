import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { RcmUserFilterAbleFields } from './specialRcm.constants';
import { Services } from './specialRcm.service';

// const getLastTowMonthTotalTeamDeposit = catchAsync(
//   async (req: Request, res: Response) => {
//     const user = req.user;

//     const result = await Services.getLastTowMonthTotalTeamDeposits(user);
//     sendResponse(res, {
//       statusCode: httpStatus.OK,
//       success: true,
//       message: 'Team Deposit get successfully',
//       data: result,
//     });
//   },
// );

const withdrawRcmWalletCoin = catchAsync(
  async (req: Request, res: Response) => {
    const user = req.user;
    const data = req.body;

    const result = await Services.withdrawRcmWalletData(user, data);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Transfered Successful',
      data: result,
    });
  },
);

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);
  const filters = pick(req.query, RcmUserFilterAbleFields);
  const user = req.user;

  const result = await Services.getAllFromDB(filters, options, user);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'special RCM users get successfully',
    data: result,
  });
});

const lastRefferer = catchAsync(async (req: Request, res: Response) => {
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);
  const filters = pick(req.query, RcmUserFilterAbleFields);
  const user = req.user;

  const result = await Services.lastRefferers(filters, options, user);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Last users get successfully',
    data: result,
  });
});

const updateToRcm = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await Services.updateOneInDB(id, req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Special Rcm created successfully',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  updateToRcm,
  lastRefferer,
  // getLastTowMonthTotalTeamDeposit,
  withdrawRcmWalletCoin,
};
