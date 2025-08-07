import {
  DepositWalletWithdraw,
  Prisma,
  TizaraWithdrowHistory,
} from '@prisma/client';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { IWithdrawFilterRequest } from './withdraw.interface';

type IWithdrawData = {
  to: string;
  amount: number;
};

const withdrowRequests = async (
  user: JwtPayload | null,
  data: IWithdrawData,
): Promise<void> => {
  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'user not provided');
  }

  const findUser = await prisma.user.findUnique({
    where: { id: user.id },
  });

  // check is band
  if (user?.status == false) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Something went wrong! Please contact the author.',
    );
  }

  if (!user || !user.id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found!');
  }
  if (findUser?.kycStatus != 'APPROVE') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You are not KYC Verified');
  }

  if (!findUser) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const wallet = await prisma.wallet.findUnique({
    where: { userId: user.id },
  });

  if (!wallet) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Wallet not found');
  }

  if (wallet.icoWallet < data.amount) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Your balance is low');
  }
  const settings = await prisma.withdrawSettings.findFirst();

  if (
    !settings ||
    !settings.minAmount ||
    !settings.maxAmount ||
    !settings.fee
  ) {
    throw new ApiError(httpStatus.BAD_GATEWAY, 'something wrong');
  }
  if (settings.minAmount > data.amount) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Minimum Bridge ${settings.minAmount} Tizara`,
    );
  }

  if (settings.maxAmount < data.amount) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Maximum Bridge ${settings.maxAmount} Tizara`,
    );
  }

  if (settings.withdrawStatus == false) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Bridge is currently off. Will back soon!',
    );
  }

  // Check if the user has exchanged within the cooldown period
  const lastWithdraw = await prisma.tizaraWithdrowHistory.findFirst({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });
  if (lastWithdraw && lastWithdraw!.status === null) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Already have an Pending Request',
    );
  }

  if (
    lastWithdraw &&
    lastWithdraw.createdAt >
    new Date(
      Date.now() - settings?.withdrawCooldownPeriodDays * 24 * 60 * 60 * 1000,
    )
  ) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `You can only Bridge once every ${settings.withdrawCooldownPeriodDays} days.`,
    );
  }

  // const withdrowData = {
  //   to: data.to,
  //   from: config.admin_wallet,
  //   value: data.amount,
  //   sender_private_key: config.wallet_secret_key,
  //   contact_address: contact_address,

  //   secret_key: config.secret_key,
  //   jwt_token: config.jwt_token,
  //   domain_name: paymentDomainName,
  // };

  // withdrowData.value -= settings.fee;
  // Calculate fee as percentage
  const feeAmount = (data.amount * settings.fee) / 100;
  const actualWithdrawAmount = data.amount - feeAmount;

  await prisma.wallet.update({
    where: { id: wallet.id },
    data: {
      icoWallet: { decrement: data.amount },
    },
  });

  await prisma.tizaraWithdrowHistory.create({
    data: {
      to: data.to,
      amount: actualWithdrawAmount,
      from: 'admin',
      userId: user.id,
      hash: ' ',
      desc: feeAmount.toString() + '%',
    },
  });



};


const updateWithdrowRequests = async (
  id: any,
  data: {
    status: boolean;
  },
): Promise<any> => {
  const findRequestById = await prisma.tizaraWithdrowHistory.findUnique({
    where: { id },
  });
  // console.log(findRequestById, 'findRequestById');

  if (!findRequestById) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Request not found');
  }

  if (findRequestById?.status != null) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Already updated');
  }
  // Use a transaction to ensure atomicity of the operations
  const updatedRequest = await prisma.$transaction(async prisma => {
    // If status is false, refund the amount to the user’s icoWallet
    if (data.status === false) {
      const userWallet = await prisma.wallet.findUnique({
        where: { userId: findRequestById.userId },
      });
      // console.log(userWallet);

      if (!userWallet) {
        throw new ApiError(httpStatus.NOT_FOUND, 'User wallet not found');
      }

      await prisma.wallet.update({
        where: { id: userWallet.id },
        data: {
          icoWallet: { increment: findRequestById.amount }, // Refund the amount
        },
      });
    }

    // Update the withdrow request status
    await prisma.tizaraWithdrowHistory.update({
      where: { id },
      data: {
        status: data.status,
      },
    });
    return;
  });

  return updatedRequest;
};

const getUserWithdrawHistory = async (
  user: JwtPayload | null,
  options: IPaginationOptions,
): Promise<IGenericResponse<TizaraWithdrowHistory[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  if (!user?.id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'user not found');
  }

  const result = await prisma.tizaraWithdrowHistory.findMany({
    where: {
      userId: user.id,
    },
    include: {
      user: {
        select: {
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
  });

  const total = await prisma.tizaraWithdrowHistory.count({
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

/**
 * @access ADMIN
 * /withdrow-request/admin-get-withdraw-history
 */
const getAllAdminWithdrawHistory = async (
  filters: IWithdrawFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<TizaraWithdrowHistory[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const andCondations: Prisma.TizaraWithdrowHistoryWhereInput[] = [];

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
  const whereConditions: Prisma.TizaraWithdrowHistoryWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.tizaraWithdrowHistory.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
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
  });

  const total = await prisma.tizaraWithdrowHistory.count({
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

const withdrowDataUpdate = async (
  id: string,
  paylode: DepositWalletWithdraw,
) => {
  const findData = await prisma.depositWalletWithdraw.findFirst({
    where: {
      id,
    },
  });

  const res = await prisma.depositWalletWithdraw.update({
    where: { id },
    data: {
      ...paylode,
    },
  });
  return res;
};

export const Services = {
  withdrowRequests,
  updateWithdrowRequests,
  getUserWithdrawHistory,
  getAllAdminWithdrawHistory,
  withdrowDataUpdate,
};
