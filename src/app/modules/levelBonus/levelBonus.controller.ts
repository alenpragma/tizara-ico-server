import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './levelBonus.service';

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  // console.log(user);

  const filters = pick(req.query, ['searchTerm', 'amount', 'bonusFrom']);
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllFromDB(filters, options, user);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Stake level Bonus get successfully',
    data: result,
  });
});

// api/v1/stack-bonus-history/admin
//  acess > admin
const getAllFromDBForAdmin = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, ['searchTerm', 'level', 'email']);
  const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

  const result = await Services.getAllForAdmin(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'All level Bonus get successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateDataById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Stake level Bonus update successfully',
    data: result,
  });
});

export const Controller = {
  getAllFromDB,
  updateOneInDB,
  getAllFromDBForAdmin,
};
