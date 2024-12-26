import { errorlogger, logger } from '../../shared/logger';
import prisma from '../../shared/prisma';

// Main function to handle stake event for user X
export const handleActiveTeamByStake = async (): Promise<void> => {
  logger.info('start team activate cron');

  const unCheckedStakes = await prisma.userStakeLogs.findMany({
    where: {
      isCheckedForActive: false,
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

  if (unCheckedStakes.length === 0) {
    logger.info('No stakes found for the last 6 houre.');
    return;
  }

  for (const stake of unCheckedStakes) {
    const response = await teamsUserStatusUpdate(stake.user);

    // Mark the stake as checked
    await prisma.userStakeLogs.update({
      where: { id: stake.id },
      data: { isCheckedForActive: true },
    });
  }

  return;
};

// Main function to calculate team stake count for user X and their upline users
const teamsUserStatusUpdate = async (user: any): Promise<void> => {
  const findStakngUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
    select: {
      id: true,
      referralCode: true,
    },
  });

  if (!findStakngUser) {
    errorlogger.error('activeate teams: User not found');
    return;
  }

  await prisma.user.update({
    where: { id: findStakngUser.id },
    data: { isPartOfActiveTeam: true },
  });

  const uplineUserIds = await getUplineUsers(findStakngUser.referralCode);
  console.log(uplineUserIds);

  for (const uplineUserId of uplineUserIds) {
    // Update the status of each upline user
    await prisma.user.update({
      where: { id: uplineUserId },
      data: { isPartOfActiveTeam: true },
    });
  }
};

// Get all upline users by tracking the referral code chain

const getUplineUsers = async (
  currentReferralCode: string,
): Promise<string[]> => {
  const uplineIds: string[] = [];
  let referralCode = currentReferralCode;

  while (referralCode) {
    const uplineUser = await prisma.user.findUnique({
      where: { myReferralCode: referralCode, isPartOfActiveTeam: false },
      select: {
        id: true,
        referralCode: true,
        email: true,
        role: true,
      },
    });

    // Stop if no further upline user exists
    if (!uplineUser) break;

    if (uplineUser.role === 'USER') {
      uplineIds.push(uplineUser.id);
    }
    referralCode = uplineUser.referralCode;
  }

  return uplineIds;
};
