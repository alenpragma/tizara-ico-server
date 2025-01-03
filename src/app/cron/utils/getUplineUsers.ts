import { logger } from '../../../shared/logger';
import prisma from '../../../shared/prisma';

// Get all upline users by tracking the referral code chain

export const getUplineUsers = async (
  sponsorReferralCode: string,
): Promise<string[]> => {
  const uplineIds: string[] = [];
  let referralCode = sponsorReferralCode;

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
