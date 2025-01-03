import { endOfDay, startOfDay, subDays } from 'date-fns'; // For date manipulation
import { errorlogger, logger } from '../../shared/logger';
import prisma from '../../shared/prisma';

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
  console.log(lastDayStakes, 'lastDayStakes');

  if (lastDayStakes.length === 0) {
    logger.info('No stakes found for the last day.');
    return;
  }

  for (const stake of lastDayStakes) {
    const response = await teamStakeCount(stake.user);
    logger.info('res', response, stake.user.email);
  }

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
  // console.log(findUser);

  // Fetch all upline users
  const uplineUserIds = await getUplineUsers(findUser.referralCode);

  const badgeResults: {
    uplineUserId: string;
    totalStake: number;
    badgeEarned: boolean;
  }[] = [];

  // Process each upline user to calculate their downline total stake
  for (const uplineUserId of uplineUserIds) {
    const { totalStake, badgeEarned } = await calculateTotalStake(uplineUserId);

    // if (badgeEarned) {
    //   console.log(`Badge awarded to upline user ${uplineUserId}`);
    // }

    // Track the result for each upline user
    badgeResults.push({ uplineUserId, totalStake, badgeEarned });
  }

  return {
    message: 'Badge distribution completed for all uplines.',
    badgeResults,
  };
};

// Get all upline users by tracking the referral code chain
const getUplineUsers = async (
  currentReferralCode: string,
): Promise<string[]> => {
  const uplineIds: string[] = [];
  let referralCode = currentReferralCode;

  while (referralCode) {
    const uplineUser = await prisma.user.findUnique({
      where: { myReferralCode: referralCode },
      select: {
        id: true,
        referralCode: true,
        email: true,
        role: true,
        rank: true,
      },
    });

    // Stop if no further upline user exists
    if (!uplineUser) break;

    if (uplineUser.role === 'USER') {
      uplineIds.push(uplineUser.id);
    }
    // Move to the next upline
    referralCode = uplineUser.referralCode;
  }

  return uplineIds;
};

// Final function to calculate the total stake of downline users for an upline user
const calculateTotalStake = async (leaderId: string) => {
  // Fetch the leader's referral code
  const leader = await prisma.user.findUnique({
    where: { id: leaderId },
    select: { myReferralCode: true, email: true, rank: true },
  });

  if (!leader) {
    throw new Error('Leader not found');
  }

  // Get all downline users (direct and indirect referrals)
  const downlineUserIds = await getDownlineUsers(leader.myReferralCode);
  // console.log(downlineUserIds, 'downlineUserIds');

  if (downlineUserIds.length === 0) {
    logger.info(`No downline users found if ${leader.email}`);
    return { totalStake: 0, badgeEarned: false };
  }

  // Sum the stakes for all downline users
  const totalStake = await prisma.userStakeLogs.aggregate({
    where: {
      userId: { in: downlineUserIds },
    },
    _sum: {
      stakeAmount: true,
    },
  });

  const totalStakedAmount = totalStake._sum.stakeAmount || 0;

  //  rank 1 = coordinator
  // Award badges based on total stake
  if (totalStakedAmount >= 100000 && leader.rank == null) {
    await prisma.user.update({
      where: { id: leaderId },
      data: { rank: 'coordinator' },
    });

    await prisma.wallet.update({
      where: { userId: leaderId },
      data: { icoWallet: 5000 },
    });

    await prisma.rankEarnedUser.create({
      data: {
        userId: leaderId,
        bonus: 5000,
        desc: `Leader ${leader.email} earned coordinator with a total stake of ${totalStakedAmount}.`,
      },
    });

    logger.info(
      `Leader ${leader.email} earned Rank 1 with a total stake of ${totalStakedAmount}.`,
    );
    return { totalStake: totalStakedAmount, badgeEarned: true };
  }

  //  rank 2 = executive

  if (totalStakedAmount >= 500000 && leader.rank == 'coordinator') {
    await prisma.user.update({
      where: { id: leaderId },
      data: { rank: 'executive' },
    });
    // Update wallet balance for Rank 2 (10000 bonus)
    await prisma.wallet.update({
      where: { userId: leaderId },
      data: { icoWallet: { increment: 10000 } },
    });

    await prisma.rankEarnedUser.create({
      data: {
        userId: leaderId,
        bonus: 10000,
        desc: `Leader ${leader.email} earned executive with a total stake of ${totalStakedAmount}.`,
      },
    });

    logger.info(
      `Leader ${leader.email} earned Rank 2 with a total stake of ${totalStakedAmount}.`,
    );
    return { totalStake: totalStakedAmount, badgeEarned: true };
  }
  return { totalStake: totalStakedAmount, badgeEarned: false };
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
