/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @typescript-eslint/no-unused-vars */
import { BuyCoinHistory, Prisma } from '@prisma/client';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { IFilterRequest } from './buyToken.interface';

type Idata = {
  coinAmount: number;
};

const create = async (
  paylode: Idata,
  userId: string,
): Promise<BuyCoinHistory> => {
  // Fetch coin settings and user wallet in parallel
  const [coinSettings, wallet] = await Promise.all([
    prisma.coinSetting.findFirst(),
    prisma.wallet.findUnique({
      where: {
        userId: userId,
      },
    }),
  ]);

  if (!coinSettings) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Token details not found');
  }

  if (!wallet) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Wallet not available');
  }

  const { maxCoin, minCoin } = coinSettings;
  const { coinAmount } = paylode;
  const { depositWallet, nativeWallet } = wallet;

  const totalPrice = coinAmount * coinSettings.coinPrice;

  if (coinAmount > maxCoin || coinAmount < minCoin) {
    throw new ApiError(httpStatus.BAD_REQUEST, "You can't buy this amount!");
  }

  if (totalPrice > depositWallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Insufficient balance');
  }

  const updatedDepositWallet = Number((depositWallet - totalPrice).toFixed(2));
  const updatedNativeWallet = Number((nativeWallet + coinAmount).toFixed(2));

  // Update user wallet and create buy coin history in a transaction
  // eslint-disable-next-line no-unused-vars
  const [updatedWallet, result] = await prisma.$transaction([
    prisma.wallet.update({
      where: { userId: userId },
      data: {
        depositWallet: updatedDepositWallet,
        nativeWallet: updatedNativeWallet,
      },
    }),

    prisma.buyCoinHistory.create({
      data: {
        coinPrice: coinSettings.coinPrice,
        coinAmount: paylode.coinAmount,
        totalPrice,
        userId: userId,
      },
    }),
  ]);

  return result;
};

const getAllFromDB = async (
  user: JwtPayload | null,
  options: IPaginationOptions,
): Promise<IGenericResponse<BuyCoinHistory[]>> => {
  // paginations
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  // search data

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Required Data not found');
  }

  const result = await prisma.buyCoinHistory.findMany({
    where: {
      userId: user.id,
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
  const total = await prisma.buyCoinHistory.count({
    where: {
      userId: user.id,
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

// const getAllFromDBForAdmin = async (): Promise<BuyCoinHistory[]> => {
//   const result = await prisma.buyCoinHistory.findMany();

//   return result;
// };

const getAllFromDBForAdmin = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<BuyCoinHistory[]>> => {
  // paginations
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  // search data
  const { searchTerm, ...filterData } = filters;

  const andCondations: Prisma.BuyCoinHistoryWhereInput[] = [];

  // if (searchTerm) {
  //   andCondations.push({
  //     OR: buyTokenHistorySearchableFields.map(field => ({
  //       [field]: {
  //         contains: searchTerm,
  //         mode: 'insensitive',
  //       },
  //     })),
  //   });
  // }

  if (searchTerm) {
    andCondations.push({
      OR: [
        {
          user: {
            email: {
              contains: searchTerm,
              mode: 'insensitive',
            },
          },
        },
      ],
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

  const whereCondations: Prisma.BuyCoinHistoryWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};
  const [result, total] = await Promise.all([

    prisma.buyCoinHistory.findMany({
      where: whereCondations,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
            phone: true,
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
    }),
    prisma.buyCoinHistory.count({ where: whereCondations }),
  ]);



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
