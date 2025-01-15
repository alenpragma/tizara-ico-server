import { Prisma } from '@prisma/client';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import { logger } from '../../../shared/logger';
import prisma from '../../../shared/prisma';
import { RcmUserSearchableFields } from './test.constants';
import { IFilterRequest } from './test.interface';

const getTeamAndStake2 = async (user: any) => {
  // Fetch the sponsor's referral details
  const sponsor = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      referralCode: true,
    },
  });

  // Log sponsor info for debugging
  // console.log('Sponsor Info:', sponsor);

  if (!sponsor || !sponsor.referralCode) {
    // console.warn('User has no referralCode. No downline possible.');
    return [];
  }

  // Recursive function to build downline tree
  const buildDownlineTree = async (
    referralCode: string,
    depth = 2,
  ): Promise<any[]> => {
    if (depth > 2) {
      // console.warn(
      //   `Maximum recursion depth reached for referralCode: ${referralCode}`,
      // );
      return [];
    }

    // console.log(`Fetching downlines for referralCode: ${referralCode}`);

    // Find all users who have this referralCode as their `myReferralCode`
    const downlines = await prisma.user.findMany({
      where: {
        myReferralCode: referralCode, // Match the sponsor's referralCode
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        referralCode: true, // Their own referralCode
        myReferralCode: true, // Who referred them
      },
    });

    // console.log(
    //   `Found ${downlines.length} downlines for referralCode: ${referralCode}`,
    // );

    // Recursively fetch their children
    return await Promise.all(
      downlines.map(async downline => {
        const children = await buildDownlineTree(
          downline.referralCode,
          depth + 1,
        ); // Use their referralCode
        console.log(
          `Downline ${downline.id} (${downline.name}) has ${children.length} children.`,
        );
        return {
          ...downline,
          children,
        };
      }),
    );
  };

  // Start building the tree from the sponsor's referralCode
  const downlineTree = await buildDownlineTree(sponsor.referralCode);

  // console.log('Final Downline Tree:', JSON.stringify(downlineTree, null, 2));

  return downlineTree;
};

const getTeamAndStake = async (user: any) => {
  const MAX_USERS = 70; // Maximum number of users to include
  let totalProcessedUsers = 0; // Counter to track total users processed

  // Fetch the sponsor's referral details
  const sponsor = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      myReferralCode: true,
    },
  });

  // console.log('Sponsor Info:', sponsor);

  if (!sponsor || !sponsor.myReferralCode) {
    logger.info('User has no referralCode. No downline possible.');
    return [];
  }

  // Recursive function to build the downline tree
  const buildDownlineTree = async (
    referralCode: string,
    processedReferralCodes = new Set<string>(), // Track processed referral codes
  ): Promise<any[]> => {
    if (processedReferralCodes.has(referralCode)) {
      logger.info(
        `Circular reference detected for referralCode: ${referralCode}`,
      );
      return [];
    }

    if (totalProcessedUsers >= MAX_USERS) {
      logger.info('Maximum user limit reached. Stopping further processing.');
      return [];
    }

    // console.log(`Fetching downlines for referralCode: ${referralCode}`);
    processedReferralCodes.add(referralCode);

    // Fetch all users who were referred by the current referralCode
    const downlines = await prisma.user.findMany({
      where: {
        referralCode: referralCode,
        isPartOfActiveTeam: true,
      },
      select: {
        id: true,
        name: true,
        email: true,
        phone: true,
        rank: true,
        referralCode: true,
        myReferralCode: true,
      },
    });

    if (downlines.length === 0) {
      // console.log(`No downlines found for referralCode: ${referralCode}`);
      return [];
    }

    // Fetch all staking details for these downlines in a single batch
    const stakeData = await prisma.userStakeLogs.findMany({
      where: {
        userId: { in: downlines.map(user => user.id) },
      },
      select: {
        userId: true,
        stakeAmount: true,
        createdAt: true,
      },
    });

    // Group staking details by userId
    const stakesByUserId = stakeData.reduce(
      (acc, stake) => {
        if (!acc[stake.userId]) acc[stake.userId] = [];
        acc[stake.userId].push(stake);
        return acc;
      },
      {} as Record<string, any[]>,
    );

    // Recursively build the downline tree for each user
    const results = [];
    for (const downline of downlines) {
      if (totalProcessedUsers >= MAX_USERS) {
        logger.info('Maximum user limit reached. Stopping further processing.');
        break;
      }

      totalProcessedUsers++;

      const children = await buildDownlineTree(
        downline.myReferralCode,
        processedReferralCodes,
      );

      results.push({
        ...downline,
        stakes: stakesByUserId[downline.id] || [],
        children,
      });
    }

    return results;
  };

  // Start building the tree from the sponsor's referralCode
  const downlineTree = await buildDownlineTree(sponsor.myReferralCode);

  // console.log(
  //   'Final Downline Tree with Stakes:',
  //   JSON.stringify(downlineTree, null, 2),
  // );

  return downlineTree;
};

const getAllFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
  user: any,
): Promise<IGenericResponse<any[]>> => {
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const findUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
    select: {
      myReferralCode: true,
      specialRcmAt: true,
    },
  });

  const andCondations = [];

  andCondations.push({
    referralCode: findUser?.myReferralCode,
  });

  if (findUser?.specialRcmAt) {
    andCondations.push({
      createdAt: {
        gte: findUser.specialRcmAt,
      },
    });
  }

  if (searchTerm) {
    andCondations.push({
      OR: RcmUserSearchableFields.map(field => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }

  // filter data
  if (Object.keys(filterData).length > 0) {
    andCondations.push({
      AND: Object.keys(filterData).map(key => {
        const value = (filterData as any)[key];
        return {
          [key]: {
            equals: value === 'true' ? true : value === 'false' ? false : value,
          },
        };
      }),
    });
  }
  const whereConditions: Prisma.UserWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.user.findMany({
    where: whereConditions,
    select: {
      id: true,
      name: true,
      email: true,
      isRcm: true,
      isSpecialRcm: true,
      specialRcmAt: true,
      wallet: true,
      _count: {
        select: { payment: true }, // Assuming `payments` relation in the `user` model
      },
      payment: {
        // Payment details for each user
        select: {
          id: true,
          priceAmount: true,
          status: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? {
            [options.sortBy]: options.sortOrder,
          }
        : {
            createdAt: 'desc',
          },
  });
  const total = await prisma.user.count({
    where: {
      AND: [...(andCondations.length > 0 ? [{ AND: andCondations }] : [])],
    },
  });

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

//
const getDownlineUsers = async (myReferralCode: string): Promise<string[]> => {
  // Fetch all users referred by the current user
  const directReferrals = await prisma.user.findMany({
    where: {
      referralCode: myReferralCode,
    },
    select: { id: true, myReferralCode: true }, // Select only necessary fields
  });

  if (directReferrals.length === 0) {
    return []; // Base case: No referrals
  }

  // Recursively fetch all referrals for each direct referral
  const downlineIds: string[] = [];
  for (const referral of directReferrals) {
    downlineIds.push(referral.id);

    // Recursive call for this user's referrals
    const indirectReferrals = await getDownlineUsers(referral.myReferralCode);
    downlineIds.push(...indirectReferrals);
  }

  return downlineIds;
};

//final
export const calculateTotalStake = async (leaderId: any) => {
  // Fetch the leader's referral code
  const leader = await prisma.user.findUnique({
    where: { id: leaderId },
    select: { myReferralCode: true },
  });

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
      userId: { in: downlineUserIds },
    },
    _sum: {
      stakeAmount: true,
    },
  });

  const totalStakedAmount = totalStake._sum.stakeAmount || 0;
  console.log(totalStakedAmount, 'totalStakedAmount');

  // Check if the total stake qualifies for badges
  if (totalStakedAmount >= 1000) {
    // Award Rank 2 badge
    await prisma.user.update({
      where: { id: leaderId },
      data: { message: 'Rank 2' },
    });

    console.log(
      `Leader ${leaderId} earned a Rank 2 badge with a total downline stake of ${totalStakedAmount}`,
    );

    return { totalStake: totalStakedAmount, badgeEarned: true };
  } else if (totalStakedAmount >= 5000) {
    // Award Rank 1 badge
    await prisma.user.update({
      where: { id: leaderId },
      data: { message: 'Rank 1' },
    });

    console.log(
      `Leader ${leaderId} earned a Rank 1 badge with a total downline stake of ${totalStakedAmount}`,
    );

    return { totalStake: totalStakedAmount, badgeEarned: true };
  }

  console.log(
    `Total downline stake for leader ${leaderId} is ${totalStakedAmount}. Badge not yet earned.`,
  );

  return { totalStake: totalStakedAmount, badgeEarned: false };
};

const getUplineUsers = async (
  currentReferralCode: string,
): Promise<string[]> => {
  const uplineIds: string[] = [];

  let referralCode = currentReferralCode;

  while (referralCode) {
    const uplineUser = await prisma.user.findUnique({
      where: { myReferralCode: referralCode },
      select: { id: true, referralCode: true },
    });

    // Stop if no further upline user exists
    if (!uplineUser) break;

    uplineIds.push(uplineUser.id);
    // Move to the next upline
    referralCode = uplineUser.referralCode;
  }

  return uplineIds;
};

// for cron
const teamStakeCount = async (user: any): Promise<any> => {
  // Ensure the user exists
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
  console.log(uplineUserIds, 'uplineUserIds aa');

  const badgeResults: {
    uplineUserId: string;
    totalStake: number;
    badgeEarned: boolean;
  }[] = [];

  // Process each upline user
  for (const uplineUserId of uplineUserIds) {
    const { totalStake, badgeEarned } = await calculateTotalStake(uplineUserId);

    if (badgeEarned) {
      console.log(`Badge awarded to upline user ${uplineUserId}`);
    }

    // Track the result for each upline user
    badgeResults.push({ uplineUserId, totalStake, badgeEarned });
  }

  return {
    message: 'Badge distribution completed for all uplines.',
    badgeResults,
  };
};

const handleStakeEvent = async (): Promise<void> => {
  const currentStake = await prisma.userStake.findFirstOrThrow({
    include: {
      user: {
        select: {
          id: true,
          email: true,
          myReferralCode: true,
          referralCode: true,
        },
      },
    },
  });
  console.log(currentStake);

  const response = await teamStakeCount(currentStake.user);

  console.log('Badge eligibility check completed:', response);
  return;
};

export const Services = {
  // getTeamAndStake,
  getTeamAndStake,
  getAllFromDB,
  teamStakeCount,
  handleStakeEvent,
};
