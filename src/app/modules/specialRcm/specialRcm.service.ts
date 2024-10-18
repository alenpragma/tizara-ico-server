import { User } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';

const getAllFromDB = async (
  options: IPaginationOptions,
): Promise<IGenericResponse<User[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.user.findMany({
    where: {
      isSpecialRcm: true,
    },
    select: {
      id: true,
      name: true,
      email: true,
      isRcm: true,
      isSpecialRcm: true,
      specialRcmAt: true,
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
  const total = await prisma.user.count({
    where: {
      isSpecialRcm: true,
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

const updateOneInDB = async (id: string, data: any): Promise<any> => {
  const { isSpecialRcm } = data;

  const updatedData: any = {
    isSpecialRcm,
  };

  const findUser = await prisma.user.findFirst({
    where: {
      id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      isSpecialRcm: true,
      specialRcmAt: true,
    },
  });
  if (!findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User not found');
  }
  if (isSpecialRcm == true) {
    updatedData.specialRcmAt = new Date();
  }

  const result = await prisma.user.update({
    where: {
      id: findUser.id,
    },
    data: updatedData,
    select: {
      name: true,
      email: true,
      isSpecialRcm: true,
      specialRcmAt: true,
    },
  });

  return result;
};

export const Services = {
  getAllFromDB,
  updateOneInDB,
};
