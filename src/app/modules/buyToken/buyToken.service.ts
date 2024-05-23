import { BuyCoinHistory, Prisma } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { buyTokenHistorySearchableFields } from './buyToken.constants';
import { IBuyTokenFilterRequest } from './buyToken.interface';

const create = async (
  data: BuyCoinHistory,
  userId: string,
): Promise<BuyCoinHistory> => {
  console.log(data, userId);

  const coinSettings = await prisma.coinSetting.findFirst();
  if (!coinSettings) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Token details not foind');
  }

  if (
    data.coinAmount > coinSettings.maxCoin ||
    data.coinAmount < coinSettings.minCoin
  ) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You can not buy this amount!');
  }

  // find user wallet
  const wallet = await prisma.wallet.findUnique({
    where: {
      userId: userId,
    },
  });
  if (!wallet) {
    throw new ApiError(httpStatus.NOT_FOUND, 'wallet not abailable');
  }
  console.log(data.totalPrice, wallet?.depositWallet);

  if (data.totalPrice > wallet?.depositWallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'insufficient balance');
  }

  const depositWalletValue = wallet.depositWallet - data.totalPrice;
  const nativeData = wallet.nativeWallet + data.coinAmount;
  console.log(depositWalletValue);

  // update uer wallet
  await prisma.wallet.update({
    where: {
      userId: userId,
    },
    data: {
      depositWallet: Number(depositWalletValue.toFixed(5)),
      nativeWallet: nativeData,
    },
  });
  console.log(data);

  data.userId = userId;
  const result = await prisma.buyCoinHistory.create({
    data,
  });

  return result;
};

const getAllFromDB = async (userId: string): Promise<BuyCoinHistory[]> => {
  const result = await prisma.buyCoinHistory.findMany({
    where: {
      userId: userId,
    },
  });

  return result;
};

// const getAllFromDBForAdmin = async (): Promise<BuyCoinHistory[]> => {
//   const result = await prisma.buyCoinHistory.findMany();

//   return result;
// };

const getAllFromDBForAdmin = async (
  filters: IBuyTokenFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<BuyCoinHistory[]>> => {
  console.log(filters, options);

  // paginations
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  // search data
  const { searchTerm, ...filterData } = filters;
  // console.log(filterData);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: buyTokenHistorySearchableFields.map(field => ({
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
  // console.log(andCondations);

  const whereCondations: Prisma.BuyCoinHistoryWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.buyCoinHistory.findMany({
    where: whereCondations,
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

  const total = await prisma.buyCoinHistory.count();
  // console.log(result);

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
  create,
  getAllFromDB,
  getAllFromDBForAdmin,
};
