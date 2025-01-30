import { User } from '@prisma/client';
import { endOfMonth, startOfMonth, subMonths } from 'date-fns';
import prisma from '../../../shared/prisma';

export const getMyRefferUsersWithPayment = async (refferCode: string) => {
  const now = new Date();
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  // 111 2024-11-30T18:00:00.000Z 2024-12-31T17:59:59.999Z

  // Fetch users referred last month
  const users = await prisma.user.findMany({
    where: {
      referralCode: refferCode,
      createdAt: {
        gte: lastMonthStart,
        lte: lastMonthEnd,
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      payment: {
        select: {
          payAmountNum: true,
        },
      },
    },
  });

  // Filter users who have at least a total payment of 10 or more
  const filteredUsers = users.filter(user => {
    const totalPayAmountNum = user.payment.reduce(
      (sum, payment) => sum + (payment.payAmountNum || 0),
      0,
    );
    return totalPayAmountNum >= 200;
  });

  return filteredUsers;
};

export const getLastTowMonthTotalTeamDeposits = async (
  user: Partial<User>,
): Promise<{
  currentMonthPaymentSumTotal: number;
  lastMonthPaymentSumTotal: number;
}> => {
  const now = new Date(user.specialRcmAt!);
  const specialRcmAt = new Date(user.specialRcmAt!);
  console.log(specialRcmAt, 'specialRcmAt');

  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  let currentMonthPaymentSumTotal = 0;
  let lastMonthPaymentSumTotal = 0;

  async function fetchReferrals(user: any) {
    const referrals = await prisma.user.findMany({
      where: {
        referralCode: user.myReferralCode,
        isSpecialRcm: false,
        createdAt: {
          gte: specialRcmAt, // Only users who joined AFTER specialRcmAt
        },
      },
      select: {
        id: true,
        name: true,
        email: true,
        referralCode: true,
        myReferralCode: true,
        referralCount: true,
        createdAt: true,
        payment: {
          where: {
            status: 'APPROVE',
            createdAt: {
              gte: lastMonthStart,
              lte: lastMonthEnd,
            },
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

    console.log(referrals, 'referrals');
    return;

    for (const referral of referrals) {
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

      (referral as any).lastMonthPaymentSum =
        lastMonthPayments._sum.payAmountNum || 0;

      lastMonthPaymentSumTotal += lastMonthPayments?._sum?.payAmountNum || 0;

      (referral as any).referrals = await fetchReferrals(referral);
    }

    return referrals;
  }

  await fetchReferrals(user);

  return {
    currentMonthPaymentSumTotal,
    lastMonthPaymentSumTotal,
  };
};

export const getAllTeamDeposits = async (user: any): Promise<any> => {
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

  // Recursive function to fetch referrals
  async function fetchReferrals(user: any) {
    const referrals = await prisma.user.findMany({
      where: {
        referralCode: user.myReferralCode,
        isSpecialRcm: false,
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
