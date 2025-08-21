import { NftToDepositWallet, Prisma, Wallet } from '@prisma/client';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { depositSearchableFields } from './TizaraTransferUsdWithdraw.constants';
import { IFilterRequest } from './TizaraTransferUsdWithdraw.interface';

type ITransfer = {
  amount: number;
};

const convartToDepositWalletService = async (
  user: JwtPayload | null,
  data: ITransfer,
): Promise<Wallet | null> => {
  let dd = true

  if (dd) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Swap feature is currently disabled.');
    return null;
  }


  const findUser = await prisma.user.findUnique({
    where: {
      id: user!.id,
    },
  });

  if (!user || !findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found!');
  }

  const wallet = await prisma.wallet.findUnique({
    where: {
      userId: user.id,
    },
  });

  if (!wallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Wallet Not Found!');
  }

  if (data.amount > wallet.icoWallet) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Insufficient My wallet. balance ${wallet.icoWallet}`,
    );
  }

  const coinSettings = await prisma.coinSetting.findFirst({});

  if (!coinSettings) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'coin price unavailable');
  }

  const calcUsd = data.amount * coinSettings?.coinPrice;

  // Proceed to update the wallet
  const updatedWallet = await prisma.wallet.update({
    where: {
      id: wallet.id,
    },
    data: {
      icoWallet: {
        decrement: data.amount,
      },
      depositWallet: {
        increment: calcUsd,
      },
    },
  });
  await prisma.myWalletToDepositWallet.create({
    data: {
      amount: data.amount,
      recived: calcUsd,
      fee: 0,
      userId: user.id,
    },
  });

  return updatedWallet;
};

const getAllNftToDepostis = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<NftToDepositWallet[]>> => {
  const { limit, page, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: depositSearchableFields.map(field => ({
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
  const whereConditions: Prisma.NftToDepositWalletWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.nftToDepositWallet.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : {
          createdAt: 'desc',
        },
  });
  const total = await prisma.payment.count({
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
  convartToDepositWalletService,

  // history
  getAllNftToDepostis,
};
