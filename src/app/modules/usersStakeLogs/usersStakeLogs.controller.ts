import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { depositMethodFilterAbleFields } from './usersStakeLogs.constants';
import { Services } from './usersStakeLogs.service';
import { TeamStakeCount } from './userStakeLogs.teamTotalStake';

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, depositMethodFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);
  const user = req.user;

  const result = await Services.getAllFromDB(filters, options, user!.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Stacked logs data get successfully',
    data: result,
  });
});

const getAllForAdmin = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ['searchTerm', 'email']);
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllAdminData(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'ADMIN: All users stake logs get successfully',
    data: result,
  });
});

//  get users bonus history
const getAlllogsReword = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllLogsRewordFromDB(user!.id, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'stake Logs Bonus history get successfully',
    data: result,
  });
});

const getAlLogsForAdmin = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ['searchTerm', 'email']);
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllLogsRewordForAdmin(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All stake Logs bonus history get successfully',
    data: result,
  });
});

// get all historys data
const getAllHisotrysFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllHistoryFromDB(user!.id, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'My stake logs Profit bounty historys get successfully',
    data: result,
  });
});

// get all historys data
const getAllAdminHisotrysFromDB = catchAsync(
  async (req: Request, res: Response) => {
    const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

    const result = await Services.getAllAdminHistoryFromDB(options);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'All users stake logs Profit bounty get successfully',
      data: result,
    });
  },
);

// get all historys data
const countMyDownlineStake = catchAsync(async (req: Request, res: Response) => {
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);
  const user = req.user;
  const result = await TeamStakeCount.handleStakeEvent(user);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'count My Downline Stake',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  getAllForAdmin,
  //
  getAlllogsReword,
  getAlLogsForAdmin,
  //

  getAllAdminHisotrysFromDB,
  getAllHisotrysFromDB,
  countMyDownlineStake,
};
