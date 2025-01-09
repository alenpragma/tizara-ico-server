import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const handleStakeEvent = async (user: JwtPayload | null): Promise<void> => {
  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User not found');
  }
  // Ensure the user exists
  const findUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
    select: {
      id: true,
      myReferralCode: true,
    },
  });

  if (!findUser) {
    return;
  }

  const response = await calculateTotalStakesForAllLevels(findUser);

  return response;
};

const calculateTotalStakesForAllLevels = async (user: any): Promise<any> => {
  const downlineUserIds = await getDownlineUsers(user.myReferralCode);

  if (downlineUserIds.length === 0) {
    return { totalStake: 0 };
  }

  const totalStake = await prisma.userStakeLogs.aggregate({
    where: {
      userId: { in: downlineUserIds },
    },
    _sum: {
      stakeAmount: true,
    },
  });

  const totalStakedAmount = totalStake._sum.stakeAmount || 0;

  return { userId: user.id, totalStake: totalStakedAmount };
};

// Recursive function to fetch all downline users (all levels)
const getDownlineUsers = async (
  myReferralCode: string,
  downlineIds: string[] = [],
): Promise<string[]> => {
  // Fetch all direct referrals
  const directReferrals = await prisma.user.findMany({
    where: {
      referralCode: myReferralCode,
      // isPartOfActiveTeam: true,
    },
    select: { id: true, myReferralCode: true },
  });

  if (directReferrals.length === 0) {
    return downlineIds;
  }

  // Add direct referrals to the downline list
  directReferrals.forEach(referral => downlineIds.push(referral.id));

  // Recursively fetch downline for each referral
  for (const referral of directReferrals) {
    await getDownlineUsers(referral.myReferralCode, downlineIds);
  }

  return downlineIds;
};

export const TeamStakeCount = {
  handleStakeEvent,
};
