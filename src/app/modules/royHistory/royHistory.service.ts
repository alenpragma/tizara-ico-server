import { DailyBonus, Prisma } from '@prisma/client';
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

const getAllForAdmin = async (
  filters: {
    searchTerm?: string;
  },
  options: IPaginationOptions,
): Promise<IGenericResponse<DailyBonus[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;
  const andConditions = [];

  if (searchTerm) {
    andConditions.push({
      OR: ['email'].map(field => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }

  if (Object.keys(filterData).length > 0) {
    andConditions.push({
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditons: Prisma.DailyBonusWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.dailyBonus.findMany({
    where: whereConditons,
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

  const total = await prisma.dailyBonus.count();

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };

  // const result = await prisma.dailyBonus.findMany({
  //   where: whereConditions,

  //   include: {
  //     userStake: true,
  //     user: {
  //       select: {
  //         email: true,
  //       },
  //     },
  //   },
  // });
  // return result;
};

export const Services = {
  getAllFromDB,
  getAllForAdmin,
};
