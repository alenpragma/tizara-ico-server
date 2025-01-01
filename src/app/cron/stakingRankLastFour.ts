import { endOfDay, startOfDay, subDays } from 'date-fns';
import { errorlogger, logger } from '../../shared/logger';
import prisma from '../../shared/prisma';

// Define rank constants for consistency
const RANKS1 = {
  RANK_2: 'Rank 2',
  RANK_3: 'Rank 3',
  RANK_4: 'Rank 4',
  RANK_5: 'Rank 5',
  RANK_6: 'Rank 6',
};

const RANKS2 = {
  RANK_2: 'executive',
  RANK_3: 'performer',
  RANK_4: 'team_leader',
  RANK_5: 'manager',
  RANK_6: 'pole_star',
  RANK_7: 'leader',
  RANK_8: 'ambassador',
  RANK_9: 'director',
};

const RANKSBONUS = {
  RANK_3: 30000,
  RANK_4: 150000,
  RANK_5: 500000,
  RANK_6: 1000000,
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

    if (!user) {
      logger.info(`Rank cron 2:  User ${userId} not found.`);
      return;
    }

    // Prevent overwriting Rank 9
    if (user.rank === RANKS2.RANK_9) {
      console.log(`User ${userId} already has Rank 9. Skipping...`);
      return;
    }

    // Fetch all upline users
    const uplineUsers = await getUplineUsers(user.referralCode);

    // Check downline ranks for all upline users
    for (const uplineUser of uplineUsers) {
      await evaluateRanks(uplineUser.id);
    }
  } catch (error) {
    errorlogger.error(
      `Rank cron 2:  Error assigning ranks to user ${userId}:`,
      error,
    );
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
      where: { referralCode: user.myReferralCode, isPartOfActiveTeam: true },
      select: { id: true, rank: true, email: true },
    });

    // Count direct referrals by rank
    const rankCounts = {
      rank2: 0,
      rank3: 0,
      rank4: 0,
      rank5: 0,
      rank6: 0,
      rank7: 0,
      rank8: 0,
    };

    directReferrals.forEach(referral => {
      if (referral.rank === RANKS2.RANK_2) rankCounts.rank2++;
      if (referral.rank === RANKS2.RANK_3) rankCounts.rank3++;
      if (referral.rank === RANKS2.RANK_4) rankCounts.rank4++;
      if (referral.rank === RANKS2.RANK_5) rankCounts.rank5++;
      if (referral.rank === RANKS2.RANK_6) rankCounts.rank6++;
      if (referral.rank === RANKS2.RANK_7) rankCounts.rank7++;
      if (referral.rank === RANKS2.RANK_8) rankCounts.rank8++;
    });

    // Fetch the entire downline isPartOfActiveTeam = true
    const downlineIds = await getDownlineUsers(user.myReferralCode);

    const teamRanks = {
      rank3: 0,
      rank4: 0,
      rank5: 0,
      rank6: 0,
      rank7: 0,
      rank8: 0,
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
        if (downlineUser.rank === RANKS2.RANK_3) teamRanks.rank3++;
        if (downlineUser.rank === RANKS2.RANK_4) teamRanks.rank4++;
        if (downlineUser.rank === RANKS2.RANK_5) teamRanks.rank5++;
        if (downlineUser.rank === RANKS2.RANK_6) teamRanks.rank6++;
        if (downlineUser.rank === RANKS2.RANK_7) teamRanks.rank7++;
        if (downlineUser.rank === RANKS2.RANK_8) teamRanks.rank8++;
      });
    }

    logger.info('Rank evaluation counts', `${user.email}`, {
      userId,
      rankCounts,
      teamRanks,
    });

    // Rank 3 assignment logic
    if (
      rankCounts.rank2 >= 3 &&
      user.rank !== RANKS2.RANK_3 &&
      user.rank == RANKS2.RANK_2
    ) {
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS2.RANK_3 },
      });

      // Update wallet balance for Rank 2 (10000 bonus)
      await prisma.wallet.update({
        where: { userId: userId },
        data: { icoWallet: { increment: RANKSBONUS.RANK_3 } },
      });

      await prisma.rankEarnedUser.create({
        data: {
          userId: userId,
          bonus: RANKSBONUS.RANK_3,
          desc: `Leader ${user.email} earned rank 3: executive with a total  rank: ${rankCounts.rank2}`,
        },
      });

      logger.info(`User ${user.email} earned Rank 3`);
    }

    // Rank 4 assignment logic
    if (
      rankCounts.rank3 >= 4 &&
      teamRanks.rank3 >= 1 &&
      user.rank != RANKS2.RANK_4 &&
      user.rank == RANKS2.RANK_3
    ) {
      // provide rank
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS2.RANK_4 },
      });

      // Update wallet balance for Rank 3
      await prisma.wallet.update({
        where: { userId: userId },
        data: { icoWallet: { increment: RANKSBONUS.RANK_4 } },
      });

      await prisma.rankEarnedUser.create({
        data: {
          userId: userId,
          bonus: RANKSBONUS.RANK_4,
          desc: `Leader ${user.email} earned rank 4: (Team Leader) with a total  direct rank: ${rankCounts.rank3} team rank ${teamRanks.rank3}`,
        },
      });
      logger.info(`User ${user.email} earned Rank 4`);
    }

    //  rank 5 provide
    if (
      rankCounts.rank4 >= 4 &&
      teamRanks.rank4 >= 3 &&
      user.rank !== RANKS2.RANK_5 &&
      user.rank == RANKS2.RANK_4
    ) {
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS2.RANK_5 },
      });

      // Update wallet balance for Rank 5
      await prisma.wallet.update({
        where: { userId: userId },
        data: { icoWallet: { increment: RANKSBONUS.RANK_5 } },
      });

      await prisma.rankEarnedUser.create({
        data: {
          userId: userId,
          bonus: RANKSBONUS.RANK_5,
          desc: `Leader ${user.email} earned rank 5: (manager) with a total  direct rank: ${rankCounts.rank4} team rank ${teamRanks.rank4}`,
        },
      });

      logger.info(`User ${user.email} earned Rank 5`);
    }

    //  rank 6 provide = pole_star
    if (
      rankCounts.rank5 >= 4 &&
      teamRanks.rank5 >= 6 &&
      user.rank !== RANKS2.RANK_6 &&
      user.rank == RANKS2.RANK_5
    ) {
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS2.RANK_6 },
      });

      // Update wallet balance for Rank 6
      await prisma.wallet.update({
        where: { userId: userId },
        data: { icoWallet: { increment: RANKSBONUS.RANK_6 } },
      });

      await prisma.rankEarnedUser.create({
        data: {
          userId: userId,
          bonus: RANKSBONUS.RANK_6,
          desc: `Leader ${user.email} earned rank 6: (pole_star) with a total  direct rank 5: ${rankCounts.rank5}, team rank 5: ${teamRanks.rank5}`,
        },
      });

      logger.info(`User ${user.email} earned Rank 6`);
    }

    //  rank 7 provide = Leader
    if (
      rankCounts.rank6 >= 4 &&
      teamRanks.rank6 >= 11 &&
      user.rank !== RANKS2.RANK_7 &&
      user.rank == RANKS2.RANK_6
    ) {
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS2.RANK_7 },
      });

      // no token bonus

      await prisma.rankEarnedUser.create({
        data: {
          userId: userId,
          bonus: 7,
          desc: `Leader ${user.email} earned rank 7: (leader) with a total  direct rank: ${rankCounts.rank6} team rank ${teamRanks.rank6}`,
        },
      });

      logger.info(`User ${user.email} earned Rank 7`);
    }

    //  rank 8 provide = ambassador
    if (
      rankCounts.rank7 >= 5 &&
      teamRanks.rank7 >= 20 &&
      user.rank != RANKS2.RANK_8 &&
      user.rank == RANKS2.RANK_7
    ) {
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS2.RANK_8 },
      });

      // no token bonus

      await prisma.rankEarnedUser.create({
        data: {
          userId: userId,
          bonus: 8,
          desc: `Leader ${user.email} earned rank 7: (leader) with a total  direct rank: ${rankCounts.rank6} team rank ${teamRanks.rank6}`,
        },
      });

      logger.info(`User ${user.email} earned Rank 7`);
    }

    //  rank 9 provide = director
    if (
      rankCounts.rank8 >= 5 &&
      teamRanks.rank8 >= 45 &&
      user.rank != RANKS2.RANK_9 &&
      user.rank == RANKS2.RANK_8
    ) {
      await prisma.user.update({
        where: { id: userId },
        data: { rank: RANKS2.RANK_9 },
      });

      // no token bonus

      await prisma.rankEarnedUser.create({
        data: {
          userId: userId,
          bonus: 9,
          desc: `Leader ${user.email} earned rank 9: (director) with a total  direct rank: ${rankCounts.rank8} team rank ${teamRanks.rank8}`,
        },
      });

      logger.info(`User ${user.email} earned Rank 7`);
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
      `Rank Cron 2:  Error fetching upline for referral code ${referralCode}:`,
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
      where: { referralCode: myReferralCode, isPartOfActiveTeam: true },
      select: { id: true, myReferralCode: true },
    });

    if (directReferrals.length === 0) return downlineIds;

    directReferrals.forEach(referral => downlineIds.push(referral.id));

    for (const referral of directReferrals) {
      await getDownlineUsers(referral.myReferralCode, downlineIds);
    }

    return downlineIds;
  } catch (error) {
    errorlogger.error(
      `Error fetching downline for referral code ${myReferralCode}:`,
      error,
    );
    return downlineIds;
  }
};

// Main function to handle stake events
const handlelRankLastFour = async (): Promise<void> => {
  logger.info('Rank cron 2:  start');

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
      logger.info('Rank Cron 2:  No stakes found for the last day.');
      return;
    }

    for (const stake of lastDayStakes) {
      await assignRanks(stake.user.id);
    }

    logger.info(
      'Rank Cron 2:  Rank evaluation completed for all stakes. Rank cron 2: END',
    );
  } catch (error) {
    errorlogger.error('Rank cron 2:  Error handling stake events:', error);
  }
};

export default handlelRankLastFour;
