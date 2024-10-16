import { Payment, Prisma } from '@prisma/client';
import axios from 'axios';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import { errorlogger } from '../../../shared/logger';
import prisma from '../../../shared/prisma';
import { depositsSearchableFields } from './cryptomus.constants';
import { IFilterRequest } from './cryptomus.interface';
import { createPayment } from './cryptomus.utils';

const createPaymentForUser = async (
  user: JwtPayload | null,
  paylode: { amount: number },
) => {
  if (!user) {
    throw new ApiError(httpStatus.BAD_GATEWAY, ' user not found');
  }
  const paymentData = await createPayment(paylode);

  if (paymentData) {
    await prisma.payment.create({
      data: {
        userId: user.id,
        orderId: paymentData.order_id,
        desc: paymentData.order_description,
        payAmountNum: Number(paymentData.price_amount),
      },
    });

    return paymentData;
  } else {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Payment Failed');
  }
};

const iPn = async (data: any) => {
  const { payment_status, payment_id } = data;
  console.log('hook', data);

  if (payment_status === 'finished' || payment_status === 'partially_paid') {
    const response = await axios.get(
      `https://api.nowpayments.io/v1/payment/${payment_id}`,
      {
        headers: {
          'x-api-key': config.now_payment_key,
          'Content-Type': 'application/json',
        },
      },
    );
    console.log(response.data);

    if (response.data) {
      const paymentIdString = String(response.data.order_id);

      const findUserOrder = await prisma.payment.findFirst({
        where: {
          orderId: paymentIdString,
        },
      });

      if (!findUserOrder) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
      }

      if (findUserOrder.status != 'PENDING') {
        throw new ApiError(httpStatus.NOT_FOUND, 'Invalid order');
      }

      await prisma.payment.update({
        where: {
          id: findUserOrder.id,
        },
        data: {
          status: 'APPROVE',
          hash: response.data.pay_address,
          payAmount: String(response.data.actually_paid),
        },
      });

      await prisma.wallet.update({
        where: {
          userId: findUserOrder.userId,
        },
        data: {
          depositWallet: {
            increment: response.data.actually_paid ?? 0,
          },
        },
      });
    }
  } else {
    errorlogger.error('Payment not completed, no update to deposit wallet');
  }
  return;
};

const getAllFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<Payment[]>> => {
  const { limit, page, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: depositsSearchableFields.map(field => ({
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
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditions: Prisma.PaymentWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.payment.findMany({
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

const getAllTeamDeposits = async (user: any): Promise<any> => {
  // Step 1: Find the user by their referral code
  const findUser = await prisma.user.findUnique({
    where: {
      myReferralCode: user.id,
    },
    select: {
      id: true,
      myReferralCode: true,
      referralCode: true,
    },
  });

  if (!findUser) {
    throw new Error('aa User not found');
  }

  const allDownlineUsers: any[] = [];

  // Step 2: Recursive function to get downline users
  const getDownlineUsers = async (parentReferralCode: string) => {
    const downlineUsers = await prisma.user.findMany({
      where: {
        referralCode: parentReferralCode, // Find users referred by this user
      },
      select: {
        id: true,
        myReferralCode: true,
        email: true,
      },
    });

    for (const user of downlineUsers) {
      allDownlineUsers.push(user);
      await getDownlineUsers(user.myReferralCode); // Recursive call for each downline user
    }
  };

  // Get all downline users starting from the found user
  const data = await getDownlineUsers(findUser.myReferralCode);
  console.log(data, 'dddd');

  // // Step 3: Get the current month start and end dates
  // const startOfMonth = new Date(
  //   new Date().getFullYear(),
  //   new Date().getMonth(),
  //   1,
  // );
  // const endOfMonth = new Date(
  //   new Date().getFullYear(),
  //   new Date().getMonth() + 1,
  //   0,
  // );

  // // Step 4: Sum the payment amounts for all downline users in the current month
  // const totalPaymentAmount = await prisma.payment.aggregate({
  //   _sum: {
  //     payAmount: true, // Assuming `payAmount` is the field where payment amounts are stored
  //   },
  //   where: {
  //     userId: {
  //       in: allDownlineUsers.map(user => user.id), // Only include payments for downline users
  //     },
  //     createdAt: {
  //       gte: startOfMonth, // Payments made on or after the start of the month
  //       lte: endOfMonth, // Payments made on or before the end of the month
  //     },
  //   },
  // });

  // return totalPaymentAmount._sum.payAmount || 0; // Return the total payment amount, default to 0 if null
};

export const Services = {
  createPaymentForUser,
  iPn,

  getAllFromDB,

  getAllTeamDeposits,
};
