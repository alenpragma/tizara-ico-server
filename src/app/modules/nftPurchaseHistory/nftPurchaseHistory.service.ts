import { NftPurchesHistory, Prisma } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';

const createData = async (
  data: NftPurchesHistory,
  id: string,
): Promise<NftPurchesHistory> => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Token not found');
  }

  const result = await prisma.nftPurchesHistory.create({
    data,
  });
  return result;
};

const getAllFromDB = async (
  id: string,
  options: IPaginationOptions,
): Promise<IGenericResponse<NftPurchesHistory[]>> => {
  const userId = await prisma.user.findUnique({
    where: {
      id,
    },
  });
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.nftPurchesHistory.findMany({
    where: {
      userId: userId?.id,
    },
    skip,
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
  });
  const total = await prisma.nftPurchesHistory.count({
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
  filters: {
    searchTerm?: string;
  },
  options: IPaginationOptions,
): Promise<IGenericResponse<NftPurchesHistory[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;
  // console.log(options);
  const andConditons = [];

  if (searchTerm) {
    andConditons.push({
      OR: ['bonusFrom'].map(field => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }

  if (Object.keys(filterData).length > 0) {
    andConditons.push({
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditons: Prisma.NftPurchesHistoryWhereInput =
    andConditons.length > 0 ? { AND: andConditons } : {};

  const result = await prisma.nftPurchesHistory.findMany({
    where: whereConditons,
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

  const total = await prisma.nftPurchesHistory.count();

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
  createData,
  getAllFromDB,
  getAllFromDBForAdmin,
};
