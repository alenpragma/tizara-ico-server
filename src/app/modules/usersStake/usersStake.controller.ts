import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { ManualStake } from '.';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { depositMethodFilterAbleFields } from './usersStake.constants';
import { Services } from './usersStake.service';

/**
 * stake api
 * @api {post}
 * @apiExample api/v1/stack-now
 *
 */

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const result = await Services.create(req.body, user);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Successfully staked amount',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, depositMethodFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);
  const user = req.user;

  const result = await Services.getAllFromDB(filters, options, user!.id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Stacked data get successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateDataById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Stack update successfully',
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
    message: 'All users stake get successfully',
    data: result,
  });
});

const getAllDeletedDataForAdmin = catchAsync(
  async (req: Request, res: Response) => {
    const filters = pick(req.query, ['searchTerm', 'email']);
    const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

    const result = await Services.getAllDeletedAdminData(filters, options);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'All users stake get successfully',
      data: result,
    });
  },
);

const softDelete = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;

  const result = await Services.softDeleteUserStake(id);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Successfully deleted',
    data: result,
  });
});

const reactivateDeletedUserStake = catchAsync(
  async (req: Request, res: Response) => {
    const { id } = req.params;

    const result = await Services.reactivateUserStake(id);
    sendResponse(res, {
      statusCode: httpStatus.OK,
      success: true,
      message: 'Undo deleted Stake',
      data: result,
    });
  },
);

const findwallet = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.findwallet();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'find wallet Stake',
    data: result,
  });
});

const mamdfasfindwallet = catchAsync(async (req: Request, res: Response) => {
  const result = await ManualStake.craesdrestak(req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'manual Staked',
    data: result,
  });
});

export const Controller = {
  createToDb,
  getAllFromDB,
  updateOneInDB,
  getAllForAdmin,
  softDelete,
  getAllDeletedDataForAdmin,
  reactivateDeletedUserStake,
  findwallet,
  mamdfasfindwallet,
};
