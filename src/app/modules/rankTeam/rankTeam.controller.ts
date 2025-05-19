import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { rankUsersFilterAbleFields } from './rankTeam.constants';
import { Services } from './rankTeam.service';

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;

  const result = await Services.getTeamAndStake(user);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'users get successfully',
    data: result,
  });
});

const getRankedUsers = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, rankUsersFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllRankedHistorys(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Ranked history get successfully',
    data: result,
  });
});

const getMyRankedBonus = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, rankUsersFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);
  const user = req.user;

  const result = await Services.getMyRankedBonus(user, filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Ranked bonus history get successfully',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  getRankedUsers,
  getMyRankedBonus
};
