import { Prisma, User } from '@prisma/client';
import { endOfMonth, startOfMonth, subMonths } from 'date-fns';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { RcmUserSearchableFields } from './specialRcm.constants';
import { IFilterRequest } from './specialRcm.interface';
import { getMyRefferUsersWithPayment } from './utils';

const getAllFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
  user: any,
): Promise<IGenericResponse<any[]>> => {
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const findUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
    select: {
      myReferralCode: true,
      specialRcmAt: true,
    },
  });
  console.log(findUser, 'findUser');

  const andCondations = [];

  andCondations.push({
    referralCode: findUser?.myReferralCode,
  });

  if (findUser?.specialRcmAt) {
    andCondations.push({
      createdAt: {
        gte: findUser.specialRcmAt,
      },
    });
  }

  if (searchTerm) {
    andCondations.push({
      OR: RcmUserSearchableFields.map(field => ({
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
      AND: Object.keys(filterData).map(key => {
        const value = (filterData as any)[key];
        return {
          [key]: {
            equals: value === 'true' ? true : value === 'false' ? false : value,
          },
        };
      }),
    });
  }
  const whereConditions: Prisma.UserWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.user.findMany({
    where: whereConditions,
    select: {
      id: true,
      name: true,
      email: true,
      isRcm: true,
      specialRcmAt: true,
      wallet: true,
      _count: {
        select: { payment: true }, // Assuming `payments` relation in the `user` model
      },
      payment: {
        // Payment details for each user
        select: {
          id: true,
          priceAmount: true,
          status: true,
          createdAt: true,
          updatedAt: true,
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
  const total = await prisma.user.count({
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

const updateOneInDB = async (id: string, data: any): Promise<any> => {
  const { isSpecialRcm } = data;

  const updatedData: any = {
    isSpecialRcm,
  };

  const findUser = await prisma.user.findFirst({
    where: {
      id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      isSpecialRcm: true,
      specialRcmAt: true,
    },
  });
  if (!findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User not found');
  }
  if (isSpecialRcm == true) {
    updatedData.specialRcmAt = new Date();
  }

  const result = await prisma.user.update({
    where: {
      id: findUser.id,
    },
    data: updatedData,
    select: {
      name: true,
      email: true,
      isSpecialRcm: true,
      specialRcmAt: true,
    },
  });

  return result;
};

const getLastTowMonthTotalTeamDeposits = async (
  user: Partial<User>,
): Promise<{
  currentMonthPaymentSumTotal: number;
  lastMonthPaymentSumTotal: number;
}> => {
  const now = new Date(user.specialRcmAt!);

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

    return referrals;
  }

  // Build the tree of referrals
  // rootUser.referrals = await fetchReferrals(rootUser);
  await fetchReferrals(rootUser);

  return {
    currentMonthPaymentSumTotal,
    lastMonthPaymentSumTotal,
  };
};

const withdrawRcmWalletData = async (user: any, data: any): Promise<any> => {
  const now = new Date();

  // Fetch root user details
  const rootUser = await prisma.user.findUnique({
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
      createdAt: true,
    },
  });

  if (!rootUser || !rootUser.isSpecialRcm) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You are not a special RCM.');
  }

  // Check if the user already withdrew this month
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);

  const existingWithdrawal = await prisma.rcmWalletWithdraw.findFirst({
    where: {
      userId: rootUser.id,
      createdAt: {
        gte: currentMonthStart,
        lte: currentMonthEnd,
      },
    },
  });

  if (existingWithdrawal) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'You have already made a withdrawal this month.',
    );
  }

  // Fetch referrals and deposits
  const userAndDeposit = await getMyRefferUsersWithPayment(
    rootUser.myReferralCode,
  );
  const teamDepositSum = await getLastTowMonthTotalTeamDeposits(rootUser);

  console.log('teamDepositSum', teamDepositSum.lastMonthPaymentSumTotal);
  console.log('userAndDeposit', userAndDeposit);

  if (
    userAndDeposit.length > 1 &&
    teamDepositSum.lastMonthPaymentSumTotal > 50
  ) {
    // Record the withdrawal
    await prisma.rcmWalletWithdraw.create({
      data: {
        amount: 500000,
        recived: 500000,
        fee: 0,
        userId: rootUser.id,
      },
    });

    return {
      message: 'You can withdraw the full amount as you meet the requirements.',
      allowed: true,
      maxWithdrawalAmount: 500000,
    };
  }

  throw new ApiError(httpStatus.BAD_REQUEST, 'Withdrawal not allowed.');
};

// Helper function to process withdrawals
const processWithdrawal = async (id: string, amount: number, fee: number) => {
  await prisma.wallet.update({
    where: {
      userId: id,
    },
    data: {
      rcmWallet: {
        decrement: amount,
      },
    },
  });
  console.log(amount, amount - fee, fee, id);

  // await prisma.rcmWalletWithdraw.create({
  //   data: {
  //     amount,
  //     received: amount - fee,
  //     fee,
  //     userId: rootUser.id,
  //   },
  // });
};

export const Services = {
  getAllFromDB,
  updateOneInDB,

  getLastTowMonthTotalTeamDeposits,
  withdrawRcmWalletData,
};
