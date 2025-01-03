import {
  DepositToDepositWallet,
  NftToDepositWallet,
  Prisma,
  Wallet,
} from '@prisma/client';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { depositSearchableFields } from './UsdTransfer.constants';
import { IFilterRequest } from './UsdTransfer.interface';

type ITransfer = {
  amount: number;
};

type ITransferToUser = {
  amount: number;
  email: string;
};

const transferToDepositWalletService = async (
  user: JwtPayload | null,
  data: ITransfer,
): Promise<Wallet> => {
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

  if (data.amount > wallet.nftWallet) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Insufficient NFT wallet balance`,
    );
  }

  // Proceed to update the wallet
  const updatedWallet = await prisma.wallet.update({
    where: {
      id: wallet.id,
    },
    data: {
      nftWallet: {
        decrement: data.amount,
      },
      depositWallet: {
        increment: data.amount,
      },
    },
  });
  await prisma.nftToDepositWallet.create({
    data: {
      amount: data.amount,
      fee: 0,
      userId: user.id,
    },
  });

  return updatedWallet;
};

const transferUserToUserService = async (
  user: JwtPayload | null,
  data: ITransferToUser,
): Promise<Wallet> => {
  // Find the sending user

  if (data.amount < 5) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Minimum transfer 5 USD');
  }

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

  // Find the receiving user
  const findReciverUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (findUser.email === findReciverUser?.email) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found');
  }
  if (!findReciverUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Receiver User Not Found!');
  }

  // Find the receiving user's wallet
  const reciverWallet = await prisma.wallet.findUnique({
    where: {
      userId: findReciverUser.id,
    },
  });

  if (!reciverWallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Receiver Wallet Not Found!');
  }

  // Find the sender's wallet
  const wallet = await prisma.wallet.findUnique({
    where: {
      userId: user.id,
    },
  });
  // console.log(reciverWallet, wallet);

  if (!wallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Wallet Not Found!');
  }

  // Check if the sender has enough balance in their NFT wallet
  if (data.amount > wallet.depositWallet) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Insufficient deposit wallet balance',
    );
  }
  // console.log(reciverWallet, wallet);

  // Proceed to update both wallets: deduct from sender and add to receiver
  const [updatedSenderWallet] = await prisma.$transaction([
    // Update the sender's wallet: deduct the amount from the nftWallet
    prisma.wallet.update({
      where: {
        id: wallet.id,
      },
      data: {
        depositWallet: {
          decrement: data.amount,
        },
      },
    }),

    // Update the receiver's wallet: increment the amount in the depositWallet
    prisma.wallet.update({
      where: {
        id: reciverWallet.id,
      },
      data: {
        depositWallet: {
          increment: data.amount,
        },
      },
    }),
  ]);

  await prisma.depositToDepositWallet.create({
    data: {
      amount: data.amount,
      fee: 0,
      userId: user.id,
      receiverId: findReciverUser.id,
    },
  });

  return updatedSenderWallet;
};

const getAllUserToUserHistoryFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<DepositToDepositWallet[]>> => {
  const { limit, page, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;

  const andCondations: Prisma.DepositToDepositWalletWhereInput[] = [];

  if (searchTerm) {
    andCondations.push({
      OR: [
        {
          user: {
            OR: [
              {
                email: {
                  contains: searchTerm,
                  mode: 'insensitive',
                },
              },
              // {
              //   name: {
              //     contains: searchTerm,
              //     mode: 'insensitive',
              //   },
              // },
            ],
          },
        },
        {
          receiver: {
            OR: [
              {
                email: {
                  contains: searchTerm,
                  mode: 'insensitive',
                },
              },
            ],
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
  const whereConditions: Prisma.DepositToDepositWalletWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.depositToDepositWallet.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
      receiver: {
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
  const total = await prisma.depositToDepositWallet.count({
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
  transferToDepositWalletService,
  transferUserToUserService,

  // history
  getAllUserToUserHistoryFromDB,
  getAllNftToDepostis,
};
