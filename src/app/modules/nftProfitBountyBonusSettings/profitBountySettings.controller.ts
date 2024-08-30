import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './profitBountySettings.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'NFT Profit bounty Settings created successfully',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getAllFromDB();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'NFT Profit bounty Settings get successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateDataById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'NFT Profit bounty Settings update successfully',
    data: result,
  });
});

// // get all historys data
// const getAllHisotrysFromDB = catchAsync(async (req: Request, res: Response) => {
//   const user = req.user;
//   const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

//   const result = await Services.getAllHistoryFromDB(user!.id, options);
//   sendResponse(res, {
//     statusCode: httpStatus.OK,
//     success: true,
//     message: 'My Profit bounty historys get successfully',
//     data: result,
//   });
// });

// // get all historys data
// const getAllAdminHisotrysFromDB = catchAsync(
//   async (req: Request, res: Response) => {
//     const options = pick(req.query, ['limit', 'page', 'sortBy', 'sortOrder']);

//     const result = await Services.getAllAdminHistoryFromDB(options);
//     sendResponse(res, {
//       statusCode: httpStatus.OK,
//       success: true,
//       message: 'All users Profit bounty get successfully',
//       data: result,
//     });
//   },
// );

export const Controller = {
  createToDb,
  getAllFromDB,
  updateOneInDB,
  // getAllHisotrysFromDB,
  // getAllAdminHisotrysFromDB,
};
