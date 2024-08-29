import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './nftDailyRoiBonusHistory.service';

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllFromDB(user?.id, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'My NFT Daily Roi History get successfully',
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
    message: 'ADMIN: Nft Purchase level bonus History get successfully',
    data: result,
  });
});

const myProfitBountyHistory = catchAsync(
  async (req: Request, res: Response) => {
    const user = req.user;
    const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

    const result = await Services.myProfitBountyHistorys(user?.id, options);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'My NFT Profit Bounty History get successfully',
      data: result,
    });
  },
);

const adminProfitBountyHistory = catchAsync(
  async (req: Request, res: Response) => {
    const user = req.user;
    const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

    const result = await Services.adminProfitBountyHistorys(user?.id, options);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Admin: all uers NFT Profit Bounty History get successfully',
      data: result,
    });
  },
);

export const Controller = {
  getAllFromDB,
  getAllFromDBForAdmin,
  myProfitBountyHistory,
  adminProfitBountyHistory,
};
