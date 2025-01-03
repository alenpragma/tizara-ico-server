import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import handlelRankLastFour from '../../cron/stakingRankLastFour';
import { handleRankOneTwo } from '../../cron/stakingRankOneTwo';
import { Services } from './test.service';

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

const countTotalteamStake = catchAsync(async (req: Request, res: Response) => {
  const result = await handleRankOneTwo();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'total team stake count and provide rank',
    data: result,
  });
});

const thiredRank = catchAsync(async (req: Request, res: Response) => {
  const result = await handlelRankLastFour();

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Checked all rank and update to next',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  countTotalteamStake,
  thiredRank,
};
