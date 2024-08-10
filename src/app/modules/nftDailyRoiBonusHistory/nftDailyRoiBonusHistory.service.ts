import { NftDailyRoiHistory, Prisma } from '@prisma/client';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { ILevelBonusFilterRequest } from './nftDailyRoiBonusHistory.interface';

const getAllFromDB = async (
  id: string,
  options: IPaginationOptions,
): Promise<IGenericResponse<NftDailyRoiHistory[]>> => {
  const userId = await prisma.user.findUnique({
    where: {
      id,
    },
  });
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.nftDailyRoiHistory.findMany({
    where: {
      userId: userId?.id,
    },
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
          phone: true,
        },
      },
      myNft: true,
    },
    skip,
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
  });
  const total = await prisma.nftDailyRoiHistory.count({
    where: {
      userId: userId?.id,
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

const getAllFromDBForAdmin = async (
  filters: ILevelBonusFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<NftDailyRoiHistory[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: ['email'].map(field => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }

  // filter data
  if (Object.keys(filterData).length > 0) {
    andCondations.push({
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          equals: (filterData as any)[key],
        },
      })),
    });
  }

  const whereConditions: Prisma.NftDailyRoiHistoryWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.nftDailyRoiHistory.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          name: true,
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

  const total = await prisma.nftDailyRoiHistory.count({
    where: {
      AND: [...(andCondations.length > 0 ? [{ AND: andCondations }] : [])],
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

export const Services = {
  getAllFromDB,
  getAllFromDBForAdmin,
};
