import { RcmSetting } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const create = async (data: RcmSetting): Promise<RcmSetting> => {
  console.log(data);
  const rcmData = await prisma.rcmSetting.findFirst();
  if (rcmData) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'rcm data already exist');
  }

  console.log(data, 'rrr');
  const result = await prisma.rcmSetting.create({
    data,
  });

  return result;
};

const getAllFromDB = async (): Promise<RcmSetting[]> => {
  const result = await prisma.rcmSetting.findMany({});

  return result;
};

const updateRoomById = async (
  id: string,
  payload: Partial<RcmSetting>,
): Promise<RcmSetting> => {
  const result = await prisma.rcmSetting.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

export const Services = {
  create,
  getAllFromDB,
  updateRoomById,
};
