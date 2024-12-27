import { endOfDay, startOfDay, subDays } from 'date-fns';
import { errorlogger, logger } from '../../shared/logger';
import prisma from '../../shared/prisma';

// Define rank constants for consistency
const RANKS = {
  RANK_2: 'Rank 2',
  RANK_3: 'Rank 3',
  RANK_4: 'Rank 4',
  RANK_5: 'Rank 5',
  RANK_6: 'Rank 6',
};

// Function to assign ranks to a user
const assignRanks = async (userId: string): Promise<void> => {
  try {
    // Fetch user details
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        referralCode: true,
        // myReferralCode: true,
        rank: true, // Fetch current rank
      },
    });
    // console.log(user);

    if (!user) {
      console.log(`User ${userId} not found.`);
      return;
    }

    // Prevent overwriting Rank 6
    if (user.rank === RANKS.RANK_6) {
      console.log(`User ${userId} already has Rank 6. Skipping...`);
      return;
    }

    // Fetch all upline users
    const uplineUsers = await getUplineUsers(user.referralCode);

    // Check downline ranks for all upline users
    for (const uplineUser of uplineUsers) {
      await evaluateRanks(uplineUser.id);
    }
  } catch (error) {
    console.error(`Error assigning ranks to user ${userId}:`, error);
  }
};

// Function to evaluate and assign ranks based on criteria
const evaluateRanks = async (userId: string): Promise<void> => {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      select: {
        id: true,
        myReferralCode: true,
        rank: true,
        email: true,
      },
    });

    if (!user) return;

    // Fetch direct referrals should be active
    const directReferrals = await prisma.user.findMany({
      where: { referralCode: user.myReferralCode, isActive: true },
      select: { id: true, rank: true, email: true },
    });

    // Count direct referrals by rank
    const rankCounts = {
      rank2: 0,
      rank3: 0,
      rank4: 0,
      rank5: 0,
    };

    directReferrals.forEach(referral => {
      if (referral.rank === RANKS.RANK_2) rankCounts.rank2++;
      if (referral.rank === RANKS.RANK_3) rankCounts.rank3++;
      if (referral.rank === RANKS.RANK_4) rankCounts.rank4++;
      if (referral.rank === RANKS.RANK_5) rankCounts.rank5++;
    });

    // Fetch the entire downline
    const downlineIds = await getDownlineUsers(user.myReferralCode);

    const teamRanks = {
      rank3: 0,
      rank4: 0,
      rank5: 0,
    };

    if (downlineIds.length > 0) {
      const downlineUsers = await prisma.user.findMany({
        where: {
          id: { in: downlineIds },
          referralCode: { not: user.myReferralCode },
        },
        select: { id: true, rank: true },
      });

      downlineUsers.forEach(downlineUser => {
        if (downlineUser.rank === RANKS.RANK_3) teamRanks.rank3++;
        if (downlineUser.rank === RANKS.RANK_4) teamRanks.rank4++;
        if (downlineUser.rank === RANKS.RANK_5) teamRanks.rank5++;
      });
    }

    // console.log(
    //   rankCounts,
    //   'direct reffer rank Count',
    //   teamRanks,
    //   'team users rank count',
    // );

    // Rank assignment logic
    if (rankCounts.rank2 >= 3 && user.rank !== RANKS.RANK_3) {
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS.RANK_3 },
      });
      logger.info(`User ${user.email} earned Rank 3`);
    }

    if (
      rankCounts.rank3 >= 4 &&
      teamRanks.rank3 >= 1 &&
      user.rank !== RANKS.RANK_4
    ) {
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS.RANK_4 },
      });
      logger.info(`User ${user.email} earned Rank 4`);
    }

    if (
      rankCounts.rank4 >= 4 &&
      teamRanks.rank4 >= 3 &&
      user.rank !== RANKS.RANK_5
    ) {
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS.RANK_5 },
      });
      logger.info(`User ${user.email} earned Rank 5`);
    }

    if (
      rankCounts.rank5 >= 4 &&
      teamRanks.rank5 >= 6 &&
      user.rank !== RANKS.RANK_6
    ) {
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS.RANK_6 },
      });
      logger.info(`User ${user.email} earned Rank 6`);
    }
  } catch (error) {
    errorlogger.error(`Error evaluating ranks for user ${userId}:`, error);
  }
};

// Fetch all upline users recursively
const getUplineUsers = async (
  referralCode: string,
  uplineUsers: any[] = [],
): Promise<any[]> => {
  try {
    const uplineUser = await prisma.user.findUnique({
      where: { myReferralCode: referralCode },
      select: { id: true, referralCode: true, role: true },
    });

    if (!uplineUser) return uplineUsers;

    if (uplineUser.role == 'USER') {
      uplineUsers.push(uplineUser);
    }
    return await getUplineUsers(uplineUser.referralCode, uplineUsers);
  } catch (error) {
    errorlogger.error(
      `Error fetching upline for referral code ${referralCode}:`,
      error,
    );

    return uplineUsers;
  }
};

// Fetch all downline users recursively
const getDownlineUsers = async (
  myReferralCode: string,
  downlineIds: string[] = [],
): Promise<string[]> => {
  try {
    // Fetch all direct referrals
    const directReferrals = await prisma.user.findMany({
      where: { referralCode: myReferralCode },
      select: { id: true, myReferralCode: true },
    });

    if (directReferrals.length === 0) return downlineIds;

    directReferrals.forEach(referral => downlineIds.push(referral.id));

    for (const referral of directReferrals) {
      await getDownlineUsers(referral.myReferralCode, downlineIds);
    }

    return downlineIds;
  } catch (error) {
    console.error(
      `Error fetching downline for referral code ${myReferralCode}:`,
      error,
    );
    return downlineIds;
  }
};

// Main function to handle stake events
const handlelRankLastFour = async (): Promise<void> => {
  // console.log('hello');

  try {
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
          select: { id: true },
        },
      },
    });

    if (lastDayStakes.length === 0) {
      // console.log('No stakes found for the last day.');
      return;
    }

    for (const stake of lastDayStakes) {
      await assignRanks(stake.user.id);
    }

    logger.info('Rank evaluation completed for all stakes.');
  } catch (error) {
    errorlogger.error('Error handling stake events:', error);
  }
};

export default handlelRankLastFour;
