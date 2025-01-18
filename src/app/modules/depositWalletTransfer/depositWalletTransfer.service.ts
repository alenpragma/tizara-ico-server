import { DepositWalletWithdraw, Prisma } from '@prisma/client';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { IFilterRequest } from '../buyToken/buyToken.interface';

type ITransfer = {
  amount: number;
  address: string;
};

const convartToDepositWalletService = async (
  user: JwtPayload | null,
  data: ITransfer,
): Promise<DepositWalletWithdraw> => {
  const findUser = await prisma.user.findUnique({
    where: {
      id: user!.id,
    },
  });

  if (!user || !findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found!');
  }

  if (findUser.kycStatus != 'APPROVE') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You are not KYC verified');
  }

  const wallet = await prisma.wallet.findUnique({
    where: {
      userId: user.id,
    },
  });

  if (!wallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Wallet Not Found!');
  }

  if (data.amount > wallet.depositWallet) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Insufficient deposit wallet. balance ${wallet.depositWallet}`,
    );
  }
  const lastWithdraw = await prisma.depositWalletWithdraw.findFirst({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (
    lastWithdraw &&
    lastWithdraw.createdAt > new Date(Date.now() - 1 * 24 * 60 * 60 * 1000)
  ) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `You can only exchange once every ${1} days.`,
    );
  }

  const fee = data.amount * 0.05;
  const receivedAmount = data.amount - fee;

  // Proceed to update the wallet
  await prisma.wallet.update({
    where: {
      id: wallet.id,
    },
    data: {
      depositWallet: {
        decrement: data.amount,
      },
    },
  });
  const res = await prisma.depositWalletWithdraw.create({
    data: {
      amount: data.amount,
      recived: receivedAmount,
      fee: fee,
      address: data.address,
      userId: user.id,
    },
  });

  return res;
};

const getAllNftToDepostis = async (
  user: JwtPayload | null,
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<DepositWalletWithdraw[]>> => {
  const { limit, page, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;

  if (user!.role === 'USER') {
    if (user?.id) {
      filterData['userId'] = user.id;
    }
  }
  const andCondations: Prisma.DepositWalletWithdrawWhereInput[] = [];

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
        // {
        //   user: {
        //     name: {
        //       contains: searchTerm,
        //       mode: 'insensitive',
        //     },
        //   },
        // },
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
  const whereConditions: Prisma.DepositWalletWithdrawWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.depositWalletWithdraw.findMany({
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
  const total = await prisma.depositWalletWithdraw.count({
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

const update = async (
  data: { status: 'APPROVE' | 'REJECT' },
  id: string,
): Promise<DepositWalletWithdraw> => {
  const transaction = await prisma.$transaction(async prisma => {
    let res;

    if (data.status === 'APPROVE') {
      res = await prisma.depositWalletWithdraw.update({
        where: { id },
        data: { status: 'APPROVE' },
      });
    } else if (data.status === 'REJECT') {
      const withdrawal = await prisma.depositWalletWithdraw.findUnique({
        where: { id },
        select: { amount: true, userId: true },
      });

      if (!withdrawal) {
        throw new Error('Withdrawal not found');
      }

      const { amount, userId } = withdrawal;

      await prisma.wallet.update({
        where: { userId },
        data: {
          depositWallet: {
            increment: amount,
          },
        },
      });

      res = await prisma.depositWalletWithdraw.update({
        where: { id },
        data: { status: 'REJECT' },
      });
    } else {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid status');
    }

    return res;
  });

  return transaction;
};

export const Services = {
  convartToDepositWalletService,

  // history
  getAllNftToDepostis,
  update,
};
