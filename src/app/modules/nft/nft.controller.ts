import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import pick from '../../../shared/pick';
import sendResponse from '../../../shared/sendResponse';
import { depositMethodFilterAbleFields } from './nft.constants';
import { Services } from './nft.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  const file = req?.file;
  console.log(file);

  // return;
  // Construct the image URL
  if (file) {
    const baseUrl = `${req.protocol}://${req.get('host')}`;
    const imageUrl = `${baseUrl}/uploads/${file!.filename}`;

    data.profileImage = imageUrl;
  }
  console.log(data, 'datas');

  return;
  const result = await Services.create(req.body);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Nft successfully added',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const filters = pick(req.query, depositMethodFilterAbleFields);
  const options = pick(req.query, ['limit', 'page', 'sortOrder', 'sortBy']);

  const result = await Services.getAllFromDB(filters, options);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Nfts get successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  const result = await Services.updateRoomById(id, req.body);
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Nft update successfully',
    data: result,
  });
});

export const Controller = {
  createToDb,
  getAllFromDB,
  updateOneInDB,
};
