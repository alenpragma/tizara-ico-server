import { endOfMonth, startOfMonth, subMonths } from 'date-fns';
import prisma from '../../../shared/prisma';

export const getMyRefferUsersWithPayment = async (refferCode: string) => {
  const now = new Date();
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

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
    return totalPayAmountNum >= 10;
  });

  return filteredUsers;
};
