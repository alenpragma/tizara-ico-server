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
        createdAt: {
          gte: now,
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
