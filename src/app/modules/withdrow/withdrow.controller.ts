import { Request, Response } from 'express';
import httpStatus from 'http-status';
import catchAsync from '../../../shared/catchAsync';
import sendResponse from '../../../shared/sendResponse';
import { Services } from './withdrow.service';

const withdrowRequest = catchAsync(async (req: Request, res: Response) => {
  const user = req.user;
  const data = req.body;

  const result = await Services.withdrowRequests(user, data);

  sendResponse(res, {
    statusCode: httpStatus.OK,
    success: true,
    message: 'Withdrow request successfull',
    data: result,
  });
});

export const Controller = {
  withdrowRequest,
};
