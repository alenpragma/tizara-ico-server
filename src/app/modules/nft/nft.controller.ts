import { Request, Response } from 'express';
import httpStatus from 'http-status';
import { deleteImage } from '../../../helpers/fileDelete';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './nft.service';

const createToDb = catchAsync(async (req: Request, res: Response) => {
  const data = req.body;
  const file = req?.file;

  if (file) {
    // const baseUrl = `${req.protocol}://${req.get('host')}`;
    const imageUrl = `https://api.tizara.co/uploads/${file!.filename}`;
    // console.log(imageUrl);

    data.data.img = imageUrl;
  }
  data.data.dailyRoi = parseInt(data.data.dailyRoi);
  data.data.duration = parseInt(data.data.duration);

  data.data.price = parseInt(data.data.price);
  data.data.quantity = parseInt(data.data.quantity);

  const result = await Services.create(data.data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Nft successfully added',
    data: result,
  });
});

const getAllFromDB = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getAllFromDB();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Nfts get successfully',
    data: result,
  });
});

const getAllActiveFromDB = catchAsync(async (req: Request, res: Response) => {
  const result = await Services.getAllActiveFromDB();
  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Active Nfts get successfully',
    data: result,
  });
});

const updateOneInDB = catchAsync(async (req: Request, res: Response) => {
  const { id } = req.params;
  // console.log(id);
  // console.log(req.body);

  const data = req.body;
  const file = req?.file;

  if (file) {
    // Fetch the existing record to get the current image URL
    const existingRecord = await Services.getDataById(id);
    const oldImageUrl = existingRecord?.img;
    if (oldImageUrl) {
      deleteImage(oldImageUrl);
    }
    // const baseUrl = `${req.protocol}://${req.get('host')}`;
    const imageUrl = `https://api.tizara.co/uploads/${file!.filename}`;
    // const imageUrl = `http://localhost:5000/uploads/${file!.filename}`;

    data.data.img = imageUrl;
  }
  data.data.dailyRoi = parseInt(data.data.dailyRoi);
  data.data.duration = parseInt(data.data.duration);
  data.data.price = parseInt(data.data.price);
  data.data.quantity = parseInt(data.data.quantity);

  const result = await Services.updateById(id, data.data);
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
  getAllActiveFromDB,
  updateOneInDB,
};
