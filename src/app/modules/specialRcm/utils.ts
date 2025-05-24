import { User } from '@prisma/client';
import { endOfMonth, startOfMonth, subMonths } from 'date-fns';
import prisma from '../../../shared/prisma';

// deposited user on last
export const getMyRefferUsersWithPayment = async (user: Partial<User>) => {
  const now = new Date();
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  // Fetch users referred last month
  const users = await prisma.user.findMany({
    where: {
      referralCode: user.myReferralCode,
      isSpecialRcm: false,
      createdAt: {
        gte:
          user.specialRcmAt && user.specialRcmAt > lastMonthStart
            ? user.specialRcmAt
            : lastMonthStart,
        lte: lastMonthEnd,
      },
    },
    select: {
      id: true,
      name: true,
      email: true,
      createdAt: true,
      payment: {
        where: {
          createdAt: {
            gte: lastMonthStart,
            lte: lastMonthEnd,
          },
        },
        select: {
          payAmountNum: true,
        },
      },
      deposit: {
        where: {
          createdAt: {
            gte: lastMonthStart,
            lte: lastMonthEnd,
          },
          isAdminUpdate: true,  
        },
        select: {
          amount: true,
        },
      },
    },
  });

  // // Filter users who have at least a total payment of 10 or more
  // const filteredUsers = users.filter(user => {
  //   const totalPayAmountNum = user.payment.reduce(
  //     (sum, payment) => sum + (payment.payAmountNum || 0),
  //     0,
  //   );
  //   return totalPayAmountNum;
  // });

  // Filter users who made at least one payment or deposit
  const filteredUsers = users.filter(user => {
    const madePayment =
      user.payment.length > 0 &&
      user.payment.some(p => (p.payAmountNum || 0) > 0);
    const madeDeposit =
      user.deposit.length > 0 &&
      user.deposit.some(d => parseFloat(d.amount || '0') > 0);

    return madePayment || madeDeposit;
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
  // console.log(specialRcmAt, 'specialRcmAt');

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

// export const getAllTeamDeposits = async (user: any): Promise<any> => {
//   const now = new Date();

//   // Date ranges for the current month and last month
//   const currentMonthStart = startOfMonth(now);
//   const currentMonthEnd = endOfMonth(now);
//   const lastMonthStart = startOfMonth(subMonths(now, 1));
//   const lastMonthEnd = endOfMonth(subMonths(now, 1));

//   let currentMonthPaymentSumTotal = 0;
//   let lastMonthPaymentSumTotal = 0;

//   // Fetch the root user and their referrals
//   const rootUser: any = await prisma.user.findUnique({
//     where: { id: user.id },
//     select: {
//       id: true,
//       name: true,
//       email: true,
//       referralCode: true,
//       myReferralCode: true,
//       referralCount: true,
//       isSpecialRcm: true,
//       specialRcmAt: true,
//     },
//   });

//   // Recursive function to fetch referrals
//   async function fetchReferrals(user: any) {
//     const referrals = await prisma.user.findMany({
//       where: {
//         referralCode: user.myReferralCode,
//         isSpecialRcm: false,
//         createdAt: {
//           gte: rootUser.specialRcmAt,
//         },
//       },
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         referralCode: true,
//         myReferralCode: true,
//         referralCount: true,
//         payment: {
//           where: {
//             status: 'APPROVE',
//           },
//           select: {
//             id: true,
//             payAmountNum: true,
//             status: true,
//             createdAt: true,
//           },
//         },
//       },
//     });

//     // Calculate payment sums for current and last months for each referral
//     for (const referral of referrals) {
//       // Sum of payments for the current month
//       const currentMonthPayments = await prisma.payment.aggregate({
//         _sum: {
//           payAmountNum: true,
//         },
//         where: {
//           userId: referral.id,
//           status: 'APPROVE',

//           createdAt: {
//             gte: currentMonthStart,
//             lte: currentMonthEnd,
//           },
//         },
//       });

//       // Sum of payments for the last month
//       const lastMonthPayments = await prisma.payment.aggregate({
//         _sum: {
//           payAmountNum: true,
//         },
//         where: {
//           userId: referral.id,
//           status: 'APPROVE',
//           createdAt: {
//             gte: lastMonthStart,
//             lte: lastMonthEnd,
//           },
//         },
//       });
//       (referral as any).currentMonthPaymentSum =
//         currentMonthPayments._sum.payAmountNum || 0;

//       (referral as any).lastMonthPaymentSum =
//         lastMonthPayments._sum.payAmountNum || 0;

//       // current month total sum
//       currentMonthPaymentSumTotal +=
//         currentMonthPayments?._sum?.payAmountNum || 0;

//       lastMonthPaymentSumTotal += lastMonthPayments?._sum?.payAmountNum || 0;

//       // Recursively fetch referrals for each referral
//       (referral as any).referrals = await fetchReferrals(referral);
//     }

//     return referrals;
//   }

//   // Build the tree of referrals
//   // rootUser.referrals = await fetchReferrals(rootUser);
//   await fetchReferrals(rootUser);

//   return {
//     currentMonthPaymentSumTotal,
//     lastMonthPaymentSumTotal,
//   };
// };

export const getAllTeamTotalStake = async (user: any): Promise<any> => {
  const now = new Date();

  // Date ranges for the current and last month
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);
  const lastMonthStart = startOfMonth(subMonths(now, 1));
  const lastMonthEnd = endOfMonth(subMonths(now, 1));

  let currentMonthStakeSumTotal = 0;
  let lastMonthStakeSumTotal = 0;
  let currentMonthNFTSum = 0;
  let lastMonthNFTSum = 0;

  // Fetch the root user
  const rootUser = await prisma.user.findUniqueOrThrow({
    where: { id: user.id },
    select: {
      id: true,
      myReferralCode: true,
      specialRcmAt: true,
    },
  });

  // Recursive function to fetch all referral IDs
  async function getAllReferralIds(
    user: any,
    collectedIds: string[] = [],
  ): Promise<string[]> {
    const referrals = await prisma.user.findMany({
      where: {
        referralCode: user.myReferralCode,
        isSpecialRcm: false,
        isPartOfActiveTeam: true,
        // createdAt: { gte: rootUser.specialRcmAt! },
      },
      select: { id: true, myReferralCode: true, email: true },
    });

    for (const referral of referrals) {
      collectedIds.push(referral.id);
      await getAllReferralIds(referral, collectedIds);
    }

    return collectedIds;
  }

  // Get all referral IDs
  const referralIds = await getAllReferralIds(rootUser);

  // console.log(referralIds, 'referralIds');

  if (referralIds.length > 0) {
    // Aggregate payments for current month
    const currentMonthPayments = await prisma.userStakeLogs.aggregate({
      _sum: {
        stakeAmount: true,
      },
      where: {
        userId: { in: referralIds },
        status: 'ACTIVE',
        createdAt: { gte: currentMonthStart, lte: currentMonthEnd },
      },
    });

    // Aggregate payments for last month
    const lastMonthPayments = await prisma.userStakeLogs.aggregate({
      _sum: {
        stakeAmount: true,
      },
      where: {
        userId: { in: referralIds },
        status: 'ACTIVE',
        createdAt: { gte: lastMonthStart, lte: lastMonthEnd },
      },
    });

    const lastMonthNftPurcheseHistory =
      await prisma.nftPurchesHistory.aggregate({
        _sum: {
          price: true,
        },
        where: {
          userId: { in: referralIds },
          createdAt: { gte: lastMonthStart, lte: lastMonthEnd },
        },
      });

    const curentMonthNftPurcheseHistory =
      await prisma.nftPurchesHistory.aggregate({
        _sum: {
          price: true,
        },
        where: {
          userId: { in: referralIds },
          createdAt: { gte: currentMonthStart, lte: currentMonthEnd },
        },
      });

    currentMonthStakeSumTotal = currentMonthPayments._sum.stakeAmount || 0;
    lastMonthStakeSumTotal = lastMonthPayments._sum.stakeAmount || 0;

    currentMonthNFTSum = curentMonthNftPurcheseHistory._sum.price || 0;
    lastMonthNFTSum = lastMonthNftPurcheseHistory._sum.price || 0;
  }

  return {
    currentMonthStakeSumTotal,
    lastMonthStakeSumTotal,
    currentMonthNFTSum,
    lastMonthNFTSum,
  };
};
