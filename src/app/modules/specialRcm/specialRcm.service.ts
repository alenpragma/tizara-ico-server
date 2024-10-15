import { DailyBonus } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';

const getAllFromDB = async (
  id: string,
  options: IPaginationOptions,
): Promise<IGenericResponse<DailyBonus[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.dailyBonus.findMany({
    where: {
      userId: id,
    },
    include: {
      userStake: true,
      user: {
        select: {
          email: true,
        },
      },
    },
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? {
            [options.sortBy]: options.sortOrder,
          }
        : {
            createdAt: 'desc',
          },
  });
  const total = await prisma.dailyBonus.count({
    where: {
      userId: id,
    },
  });

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

const updateOneInDB = async (data: any): Promise<any> => {
  const rcmData = await prisma.user.findFirst();
  if (rcmData) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'rcm data already exist');
  }

  const result = await prisma.user.update({
    where: {
      id: data.id,
    },
    data: {
      isRcm: true,
    },
  });

  return result;
};

export const Services = {
  getAllFromDB,
  updateOneInDB,
};
