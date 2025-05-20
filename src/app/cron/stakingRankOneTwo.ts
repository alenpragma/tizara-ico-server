import { endOfDay, startOfDay, subDays } from 'date-fns'; // For date manipulation
import { errorlogger, logger } from '../../shared/logger';
import prisma from '../../shared/prisma';
import { getUplineUsers } from './utils/getUplineUsers';

// Main function to handle stake event for user X
export const handleRankOneTwo = async (): Promise<void> => {
  logger.info('start stake count cron');

  // Fetch and process last day's stakes
  const yesterday = subDays(new Date(), 1);
  const startOfYesterday = startOfDay(yesterday);
  const endOfYesterday = endOfDay(yesterday);

  const lastDayStakes = await prisma.userStakeLogs.findMany({
    where: {
      createdAt: {
        gte: startOfYesterday,
        lte: endOfYesterday,
      },
    },
    include: {
      user: {
        select: {
          id: true,
          myReferralCode: true,
          referralCode: true,
          email: true,
        },
      },
    },
  });

  if (lastDayStakes.length === 0) {
    logger.info('No stakes found for the last day.');
    return;
  }

  for (const stake of lastDayStakes) {
    const response = await teamStakeCount(stake.user);
    // console.log('res', response, stake.user.email);
  }
  logger.info('END RANk stake count cron');

  return;
};

// Main function to calculate team stake count for user X and their upline users
const teamStakeCount = async (user: any): Promise<any> => {
  // Ensure the user exists
  // staking user
  const findUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
    select: {
      id: true,
      referralCode: true,
      myReferralCode: true,
      rank: true,
    },
  });

  if (!findUser) {
    errorlogger.error('User not found');
    return;
  }

  // Fetch all upline users
  const uplineUserIds = await getUplineUsers(findUser.referralCode); // send sponsor code

  const badgeResults: {
    uplineUserId: string;
    totalStake: number;
    badgeEarned: boolean;
  }[] = [];

  // Process each upline user to calculate their downline total stake
  for (const uplineUserId of uplineUserIds) {
    await calculateEveryTeamStake(uplineUserId);
  }

  return {
    message: 'Badge distribution completed for all uplines.',
    badgeResults,
  };
};
const calculateEveryTeamStake = async (leaderId: string) => {
  // Fetch leader's information
  const leader = await prisma.user.findUnique({
    where: { id: leaderId },
    select: { id: true, email: true, myReferralCode: true, rank: true },
  });

  if (!leader) {
    throw new Error('Leader not found');
  }

  // Fetch direct referrals of the leader as team member
  const directReferrals = await prisma.user.findMany({
    where: { referralCode: leader.myReferralCode },
    select: { id: true, myReferralCode: true, email: true },
  });

  let maxStakedTeamAmount = 0;
  let maxStakedTeamId = null;
  let totalOtherStakes = 0;

  const teamStakeAmounts: { referralId: string; stakeAmount: number }[] = [];

  // Calculate the stake amount for each referral's team
  for (const referral of directReferrals) {
    const downlineIds = await getDownlineUsers(referral.myReferralCode);
    downlineIds.push(referral.id); // Include the referral itself

    const teamStakeAmount = await countTeamTotalStake(downlineIds);

    teamStakeAmounts.push({
      referralId: referral.id,
      stakeAmount: teamStakeAmount,
    });

    if (teamStakeAmount > maxStakedTeamAmount) {
      maxStakedTeamAmount = teamStakeAmount;
      maxStakedTeamId = referral.id;
    }
  }

  // Calculate totalOtherStakes by summing all team stakes except the maxStakedTeamAmount
  totalOtherStakes = teamStakeAmounts
    .filter(team => team.referralId !== maxStakedTeamId)
    .reduce((sum, team) => sum + team.stakeAmount, 0);

  logger.info(
    leader.email,
    'Max Team :',
    maxStakedTeamAmount,
    'others team',
    totalOtherStakes,
  );

  if (
    maxStakedTeamAmount >= 40000 &&
    totalOtherStakes >= 60000 &&
    leader.rank == null
  ) {

    // await prisma.user.update({
    //   where: { id: leaderId },
    //   data: { rank: 'coordinator' },
    // });

    // await prisma.wallet.update({
    //   where: { userId: leaderId },
    //   data: { icoWallet: { increment: 5000 } },
    // });
    // await prisma.rankEarnedUser.create({
    //   data: {
    //     userId: leaderId,
    //     bonus: 5000,
    //     rank: 'coordinator',
    //     desc: `Leader ${leader.email} earned Coordinator with a max team staked ${maxStakedTeamAmount}, others team total stake: ${totalOtherStakes}`,
    //   },
    // });
    const wallet = await prisma.wallet.findUnique({
      where: { userId: leaderId },
    });
    const prevBalance = wallet!.icoWallet;
    const newBalance = prevBalance + 5000;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: leaderId },
        data: { rank: 'coordinator' },
      }),
      prisma.wallet.update({
        where: { userId: leaderId },
        data: { icoWallet: { increment: 5000 } },
      }),
      prisma.rankEarnedUser.create({
        data: {
          userId: leaderId,
          bonus: 5000,
          rank: 'coordinator',
          desc: `Leader ${leader.email} earned Coordinator with a max team staked ${maxStakedTeamAmount}, others team total stake: ${totalOtherStakes}`,
          previesBalance: prevBalance,
          newBalance: newBalance,
        },
      }),
    ]);

    logger.info(
      `Leader ${leader.email} earned Rank 1 with a max stake team: ${maxStakedTeamAmount}. others total stake: ${totalOtherStakes} prevBalance: ${prevBalance}`,
    );
  }

  if (
    maxStakedTeamAmount >= 200000 &&
    totalOtherStakes >= 300000 &&
    leader.rank == 'coordinator'
  ) {
    const wallet = await prisma.wallet.findUnique({
      where: { userId: leaderId },
    });
    const prevBalance = wallet!.icoWallet;
    const newBalance = prevBalance + 10000;

    await prisma.$transaction([
      prisma.user.update({
        where: { id: leaderId },
        data: { rank: 'executive' },
      }),
      // Update wallet balance for Rank 2 (10000 bonus)
      prisma.wallet.update({
        where: { userId: leaderId },
        data: { icoWallet: { increment: 10000 } },
      }),

      prisma.rankEarnedUser.create({
        data: {
          userId: leaderId,
          bonus: 10000,
          rank: 'executive',
          previesBalance: prevBalance,
          newBalance: newBalance,
          desc: `Leader ${leader.email} earned Executive with a max team staked ${maxStakedTeamAmount}, others team total stake: ${totalOtherStakes}`,
        },
      })
    ]);
    logger.info(
      `Leader ${leader.email} earned Rank 2 with a max stake team: ${maxStakedTeamAmount}. others total stake: ${totalOtherStakes} prevBalance: ${prevBalance}`,
    );
  }
};

// Optimized recursive downline calculation
const getDownlineUsers = async (
  myReferralCode: string,
  downlineIds: string[] = [],
): Promise<string[]> => {
  // Fetch all direct referrals
  // shoule be active
  const directReferrals = await prisma.user.findMany({
    where: {
      referralCode: myReferralCode,
      isPartOfActiveTeam: true,
    },
    select: { id: true, myReferralCode: true },
  });

  if (directReferrals.length === 0) {
    return downlineIds; // No further referrals, return the current downline
  }

  // Add direct referrals' IDs to the downline
  directReferrals.forEach(referral => downlineIds.push(referral.id));

  // Recursively fetch downline for each direct referral
  for (const referral of directReferrals) {
    await getDownlineUsers(referral.myReferralCode, downlineIds); // Recursive call
  }

  return downlineIds; // Return all downline IDs
};

const countTeamTotalStake = async (downlineIds: any) => {
  const teamStake = await prisma.userStakeLogs.aggregate({
    where: { userId: { in: downlineIds } },
    _sum: { stakeAmount: true },
  });
  const totalStake = teamStake._sum.stakeAmount || 0;
  return totalStake;
};
