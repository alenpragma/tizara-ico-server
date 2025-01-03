import { endOfDay, startOfDay, subDays } from 'date-fns'; // For date manipulation
import { errorlogger, logger } from '../../shared/logger';
import prisma from '../../shared/prisma';
import { getUplineUsers } from './utils/getUplineUsers';

// Main function to handle stake event for user X
export const handleRankOneTwoTest = async (): Promise<void> => {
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
  console.log(uplineUserIds, 'uplineUserIds');

  const badgeResults: {
    uplineUserId: string;
    totalStake: number;
    badgeEarned: boolean;
  }[] = [];

  // Process each upline user to calculate their downline total stake
  for (const uplineUserId of uplineUserIds) {
    await calculateEveryTeamStake(uplineUserId);

    // const { totalStake, badgeEarned } = await calculateTotalStake(uplineUserId);

    // if (badgeEarned) {
    //   console.log(`Badge awarded to upline user ${uplineUserId}`);
    // }

    // Track the result for each upline user
    // badgeResults.push({ uplineUserId, totalStake, badgeEarned });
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
    select: { id: true, myReferralCode: true, rank: true },
  });

  if (!leader) {
    throw new Error('Leader not found');
  }

  //  1 find

  // Fetch direct referrals of the leader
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

  // Calculate and assign rank based on criteria
  if (
    maxStakedTeamAmount >= 4000 &&
    totalOtherStakes >= 6000 &&
    leader.rank == null
  ) {
    await prisma.user.update({
      where: { id: leaderId },
      data: { rank: 'rank 1' },
    });
    console.log(`Leader ${leaderId} assigned rank 1`);
  } else if (
    maxStakedTeamAmount >= 200000 &&
    totalOtherStakes >= 300000 &&
    leader.rank == null
  ) {
    await prisma.user.update({
      where: { id: leaderId },
      data: { rank: 'rank 2' },
    });
    console.log(`Leader ${leaderId} assigned rank 2`);
  }

  // Final results
  console.log(`Max Staked Team ID: ${maxStakedTeamId}`);
  console.log(`Max Staked Team Amount: ${maxStakedTeamAmount}`);
  console.log(totalOtherStakes);

  return {
    maxStakedTeamId,
    maxStakedTeamAmount,
    totalOtherStakes,
  };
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
