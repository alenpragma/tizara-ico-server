import { withdrawSettings } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const create = async (data: withdrawSettings): Promise<withdrawSettings> => {
  const res = await prisma.withdrawSettings.findFirst();
  if (res) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Bridge settings already exist');
  }

  const result = await prisma.withdrawSettings.create({
    data,
  });

  return result;
};

const getAllFromDB = async (): Promise<withdrawSettings[]> => {
  const result = await prisma.withdrawSettings.findMany({});

  return result;
};

const updateRoomById = async (
  id: string,
  payload: Partial<withdrawSettings>,
): Promise<withdrawSettings> => {
  const result = await prisma.withdrawSettings.update({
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
