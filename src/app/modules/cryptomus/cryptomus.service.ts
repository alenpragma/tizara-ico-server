import { Payment, Prisma } from '@prisma/client';
import axios from 'axios';
import { endOfMonth, startOfMonth, subMonths } from 'date-fns';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import { errorlogger, logger } from '../../../shared/logger';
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
        desc: "USDT",
        priceAmount: paymentData.price_amount,
      },
    });
    logger.info(`Now Payment: createPaymentForUser success for user ${user.id}, order ID: ${paymentData.order_id}`);
    return paymentData;
  } else {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Payment Failed');
  }
};

const iPn = async (data: any) => {

  logger.info(`NowPayments IPN Data: ${JSON.stringify(data)}`);

  const { payment_status, payment_id } = data;
  logger.info(
    'Payment: ipn info all hook',
    payment_status,
    data.order_id,
    payment_id,
  );

  if (payment_status === 'finished' || payment_status === 'partially_paid') {
    await prisma.$transaction(async (tx) => {
      const response = await axios.get(
        `https://api.nowpayments.io/v1/payment/${payment_id}`,
        {
          headers: {
            'x-api-key': config.now_payment_key,
            'Content-Type': 'application/json',
          },
        },
      );
      logger.info(`NowPayments IPN Response: ${JSON.stringify(response.data)}`);

      if (response.data) {
        const paymentIdString = String(response.data.order_id);

        const findUserOrder = await prisma.payment.findFirst({
          where: {
            orderId: paymentIdString,
          },
          include: {
            user: true
          }
        });

        if (!findUserOrder) {
          throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
        }

        if (findUserOrder.status != 'PENDING') {
          throw new ApiError(httpStatus.NOT_FOUND, 'Invalid order');
        }

        await tx.payment.update({
          where: {
            id: findUserOrder.id,
          },
          data: {
            status: 'APPROVE',
            hash: response.data.pay_address,
            payAmountNum: response.data.actually_paid,
          },
        });

        const wallet = await tx.wallet.update({
          where: {
            userId: findUserOrder.userId,
          },
          data: {
            depositWallet: {
              increment: response.data.actually_paid ?? 0,
            },
          },
        });

        logger.info(`user ${findUserOrder.userId, findUserOrder?.user?.email}: recived ${JSON.stringify(response.data.actually_paid)}`);

      }
    });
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
  const now = new Date();

  // Date ranges for the current month and last month
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  let currentMonthPaymentSumTotal = 0;
  let lastMonthPaymentSumTotal = 0;

  // Fetch the root user and their referrals
  const rootUser: any = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      referralCode: true,
      myReferralCode: true,
      referralCount: true,
      isSpecialRcm: true,
      specialRcmAt: true,
    },
  });

  if (rootUser && !rootUser.isSpecialRcm) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Your are not special rcm');
  }

  // Recursive function to fetch referrals
  async function fetchReferrals(user: any) {
    const referrals = await prisma.user.findMany({
      where: {
        referralCode: user.myReferralCode,
        createdAt: {
          gte: rootUser.specialRcmAt,
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        referralCode: true,
        myReferralCode: true,
        referralCount: true,
        payment: {
          where: {
            status: 'APPROVE',
          },
          select: {
            id: true,
            payAmountNum: true,
            status: true,
            createdAt: true,
          },
        },
      },
    });

    // Calculate payment sums for current and last months for each referral
    for (const referral of referrals) {
      // Sum of payments for the current month
      const currentMonthPayments = await prisma.payment.aggregate({
        _sum: {
          payAmountNum: true,
        },
        where: {
          userId: referral.id,
          status: 'APPROVE',

          createdAt: {
            gte: currentMonthStart,
            lte: currentMonthEnd,
          },
        },
      });

      // Sum of payments for the last month
      const lastMonthPayments = await prisma.payment.aggregate({
        _sum: {
          payAmountNum: true,
        },
        where: {
          userId: referral.id,
          status: 'APPROVE',
          createdAt: {
            gte: lastMonthStart,
            lte: lastMonthEnd,
          },
        },
      });
      (referral as any).currentMonthPaymentSum =
        currentMonthPayments._sum.payAmountNum || 0;

      (referral as any).lastMonthPaymentSum =
        lastMonthPayments._sum.payAmountNum || 0;

      // current month total sum
      currentMonthPaymentSumTotal +=
        currentMonthPayments?._sum?.payAmountNum || 0;

      lastMonthPaymentSumTotal += lastMonthPayments?._sum?.payAmountNum || 0;

      // Recursively fetch referrals for each referral
      (referral as any).referrals = await fetchReferrals(referral);
    }
    // console.log(currentMonthPaymentSumTotal, 'currentMonthPaymentSumTotal');
    // console.log(lastMonthPaymentSumTotal, 'lastMonthPaymentSumTotal');

    return referrals;
  }

  // Build the tree of referrals
  // rootUser.referrals = await fetchReferrals(rootUser);
  await fetchReferrals(rootUser);

  return {
    teamDeposit: {
      currentMonthPaymentSumTotal,
      lastMonthPaymentSumTotal,
    },
  };
};

const getMyRefferUsers = async (refferCode: string) => {
  const users = await prisma.user.findMany({
    where: {
      referralCode: refferCode,
    },
    select: {
      id: true,
      name: true,
      payment: {
        select: {
          payAmountNum: true,
        },
      },
    },
  });

  const filteredUsers = users.filter(user => {
    const totalPayAmountNum = user.payment.reduce(
      (sum, payment) => sum + (payment.payAmountNum || 0),
      0,
    );
    return totalPayAmountNum >= 30;
  });

  return filteredUsers;
};



const updatePaymentStatus = async (id: string) => {
  const res = await prisma.payment.update({
    where: {
      id: id
    },
    data: {
      status: "APPROVE"
    }
  })
  return res;
};

export const Services = {
  createPaymentForUser,
  iPn,

  getAllFromDB,

  getAllTeamDeposits,
  updatePaymentStatus
};

//. find monthly team deposit 5000 usd
// find last month reffer user and them should be 10 user mnimum deposit 200 use
