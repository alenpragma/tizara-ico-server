import { Prisma, RcmSetting, TransactionHistory } from '@prisma/client';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';

const createData = async (data: RcmSetting): Promise<RcmSetting> => {
  const result = await prisma.rcmSetting.create({
    data,
  });
  return result;
};

const getAllFromDB = async (
  email: string,
  options: IPaginationOptions,
): Promise<IGenericResponse<TransactionHistory[]>> => {
  const userId = await prisma.user.findUnique({
    where: {
      email: email,
    },
  });
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.transactionHistory.findMany({
    where: {
      userId: userId?.id,
    },
    skip,
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
  });
  const total = await prisma.transactionHistory.count({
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
): Promise<IGenericResponse<TransactionHistory[]>> => {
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
  const whereConditons: Prisma.TransactionHistoryWhereInput =
    andConditons.length > 0 ? { AND: andConditons } : {};

  const result = await prisma.transactionHistory.findMany({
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

  const total = await prisma.transactionHistory.count();

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

// return result;
const updateDataById = async (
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
  createData,
  getAllFromDB,
  getAllFromDBForAdmin,
  updateDataById,
};
