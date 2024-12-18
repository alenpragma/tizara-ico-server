import { endOfDay, startOfDay, subDays } from 'date-fns'; // For date manipulation
import prisma from '../../../shared/prisma';

// Main function to handle stake event for user X
const handleStakeEvent = async (): Promise<void> => {
  // Fetch and process last day's stakes
  const yesterday = subDays(new Date(), 1); // Get yesterday's date
  const startOfYesterday = startOfDay(yesterday); // Start of yesterday
  const endOfYesterday = endOfDay(yesterday); // End of yesterday

  const lastDayStakes = await prisma.userStake.findMany({
    where: {
      createdAt: {
        gte: startOfYesterday, // Greater than or equal to the start of the day
        lte: endOfYesterday, // Less than or equal to the end of the day
      },
    },
    include: {
      user: {
        select: {
          id: true,
          myReferralCode: true,
          referralCode: true,
        },
      },
    },
  });

  if (lastDayStakes.length === 0) {
    console.log('No stakes found for the last day.');
    return;
  }

  for (const stake of lastDayStakes) {
    const response = await teamStakeCount(stake.user);
    console.log(
      `Processed stake for user ${stake.user.id}. Response:`,
      response,
    );
  }

  // const response = await teamStakeCount(lastDayStakes.user);
  // usrs check
  // console.log('Badge eligibility check completed:', response);
  return;
};

// 2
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
    },
  });

  if (!findUser) {
    throw new Error('User not found');
  }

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
      select: { id: true, referralCode: true, email: true },
    });

    // Stop if no further upline user exists
    if (!uplineUser) break;

    uplineIds.push(uplineUser.id);
    // Move to the next upline
    referralCode = uplineUser.referralCode;
  }

  // console.log(uplineIds, 'uplineIds');

  return uplineIds;
};

// Final function to calculate the total stake of downline users for an upline user
const calculateTotalStake = async (leaderId: string) => {
  // Fetch the leader's referral code
  const leader = await prisma.user.findUnique({
    where: { id: leaderId },
    select: { myReferralCode: true },
  });
  // console.log(leader, 'leader');

  if (!leader) {
    throw new Error('Leader not found');
  }

  // Get all downline users (direct and indirect referrals)
  const downlineUserIds = await getDownlineUsers(leader.myReferralCode);

  if (downlineUserIds.length === 0) {
    console.log('No downline users found.');
    return { totalStake: 0, badgeEarned: false };
  }

  // Sum the stakes for all downline users
  const totalStake = await prisma.userStake.aggregate({
    where: {
      userId: { in: downlineUserIds }, // Aggregate for all downline users
    },
    _sum: {
      stakeAmount: true, // Sum the stakeAmount
    },
  });

  const totalStakedAmount = totalStake._sum.stakeAmount || 0;

  // Award badges based on total stake
  if (totalStakedAmount >= 10000) {
    await prisma.user.update({
      where: { id: leaderId },
      data: { message: 'Rank 2' },
    });

    console.log(
      `Leader ${leaderId} earned Rank 2 with a total stake of ${totalStakedAmount}.`,
    );
    return { totalStake: totalStakedAmount, badgeEarned: true };
  } else if (totalStakedAmount >= 5000) {
    await prisma.user.update({
      where: { id: leaderId },
      data: { message: 'Rank 1' },
    });

    // console.log(
    //   `Leader ${leaderId} earned Rank 1 with a total stake of ${totalStakedAmount}.`,
    // );
    return { totalStake: totalStakedAmount, badgeEarned: true };
  }

  // console.log(
  //   `Leader ${leaderId} has a total stake of ${totalStakedAmount}. No badge earned.`,
  // );
  return { totalStake: totalStakedAmount, badgeEarned: false };
};

// Optimized recursive downline calculation
const getDownlineUsers = async (
  myReferralCode: string,
  downlineIds: string[] = [],
): Promise<string[]> => {
  // Fetch all direct referrals
  const directReferrals = await prisma.user.findMany({
    where: {
      referralCode: myReferralCode, // Find users referred by this user
    },
    select: { id: true, myReferralCode: true },
  });

  // console.log(directReferrals, 'directReferrals');

  if (directReferrals.length === 0) {
    return downlineIds; // No further referrals, return the current downline
  }

  // Add direct referrals' IDs to the downline
  directReferrals.forEach(referral => downlineIds.push(referral.id));

  // Recursively fetch downline for each direct referral
  for (const referral of directReferrals) {
    await getDownlineUsers(referral.myReferralCode, downlineIds); // Recursive call
  }
  // console.log(downlineIds, 'downlineIds');

  return downlineIds; // Return all downline IDs
};

export const Services2 = {
  handleStakeEvent,
};
