import { Prisma, RankEarnedUser } from '@prisma/client';
import { JwtPayload } from 'jsonwebtoken';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import { logger } from '../../../shared/logger';
import prisma from '../../../shared/prisma';
import { IFilterRequest } from './rankTeam.interface';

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
    console.warn('User has no referralCode. No downline possible.');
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

const getAllRankedHistorys = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<RankEarnedUser[]>> => {
  const { limit, page, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;

  const andCondations: Prisma.RankEarnedUserWhereInput[] = [];

  if (searchTerm) {
    andCondations.push({
      OR: [
        {
          user: {
            OR: [
              {
                email: {
                  contains: searchTerm,
                  mode: 'insensitive',
                },
              },
            ],
          },
        },
      ],
    });
  }

  // filter data
  if (Object.keys(filterData).length > 0) {
    andCondations.push({
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditions =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.rankEarnedUser.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          id: true,
          email: true,
        },
      },
    },
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : {
            createdAt: 'desc',
          },
  });
  const total = await prisma.rankEarnedUser.count({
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


const getMyRankedBonus = async (
  user: JwtPayload | null,
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<RankEarnedUser[]>> => {
  const { limit, page, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;

  const andCondations: Prisma.RankEarnedUserWhereInput[] = [];
  filterData.userId = user!.id;

  // filter data
  if (Object.keys(filterData).length > 0) {
    andCondations.push({
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditions =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.rankEarnedUser.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          id: true,
          email: true,
        },
      },
    },
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : {
          createdAt: 'desc',
        },
  });
  const total = await prisma.rankEarnedUser.count({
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

 
export const Services = {
  getTeamAndStake,
  getAllRankedHistorys,
  getMyRankedBonus
};
