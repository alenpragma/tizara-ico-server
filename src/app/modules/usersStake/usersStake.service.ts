/* eslint-disable @typescript-eslint/no-explicit-any */
import { Prisma, UserStake } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { IFilterRequest } from './usersStake.interface';

/**
 * stake api
 *
 * @param data - The data to be used for creating the stake record.
 * @returns A promise that resolves to the created stake record.
 *
 * @api {post}
 * @apiExample ../api/v1/stack-now
 * @access USER
 *
 */

// type IStakeData = {
//   stakeAmount: number;
//   wallet: string;
//   planId: string;
//   userId: string;
// };

export type StakePlan = {
  userId: string;
  stakeAmount: number;
  wallet: string;
  planId?: string;
  planName: string;
  duration: string;
  dailyRoy: number;
  apy: number;
};

const create = async (paylode: StakePlan, user: any): Promise<any> => {
  const data: StakePlan = {
    userId: user.id,
    stakeAmount: paylode.stakeAmount,
    wallet: paylode.wallet,
    planId: paylode.planId,
    planName: '',
    duration: '',
    dailyRoy: 0,
    apy: 0,
  };

  if (!data.planId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'failed');
  }
  // Fetch the staking plan and user wallet
  // find userWallet, user chosse stake Plan, LevelBonus for 6 level
  const [userPlan, userWallet, userLevelBonus, stakingUser] = await Promise.all(
    [
      prisma.stakeCoinPlan.findUnique({
        where: { id: data.planId },
      }),
      prisma.wallet.findUnique({
        where: { userId: user.id },
      }),
      await prisma.stakeBonusLevel.findFirst({}),
      await prisma.user.findUnique({
        where: {
          id: user.id,
        },
      }),
    ],
  );

  // init validations  start
  if (!userWallet || !userPlan) {
    throw new ApiError(httpStatus.BAD_GATEWAY, 'data not found');
  }

  if (data.wallet == 'nativewallet') {
    if (userWallet?.nativeWallet < data?.stakeAmount) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'insufficient native wallet balance',
      );
    }
  }
  if (data.wallet == 'mywallet') {
    if (userWallet?.icoWallet < data?.stakeAmount) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'insufficient MY wallet balance',
      );
    }
  }

  if (data.wallet == 'icowallet') {
    if (userWallet?.newIcoWallet < data?.stakeAmount) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'insufficient ICO wallet balance',
      );
    }
  }

  if (userPlan.minimum > data.stakeAmount) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Your stake Amount  is low');
  }

  if (!userLevelBonus) {
    throw new ApiError(httpStatus.BAD_GATEWAY, 'Bonus levels not Found');
  }

  if (!stakingUser) {
    throw new ApiError(httpStatus.BAD_GATEWAY, 'Staking User not Found');
  }
  // init validations  end

  //  add others data in

  // update all 2 year
  const toalRoi = (paylode.stakeAmount / 100) * userPlan.apy;
  const dailyRoy = toalRoi / Number(userPlan.duration);

  data.planName = userPlan.planName;
  data.duration = userPlan.duration;
  data.dailyRoy = Number(dailyRoy.toFixed(2));
  data.apy = userPlan.apy;

  // Find up to three levels of referred users  *start
  const referredUsers: any = [];
  let currentUserId = user.id;

  // Loop to find up to 10 levels of referred users.

  for (let level = 0; level < 10; level++) {
    const currentUser = await prisma.user.findUnique({
      where: { id: currentUserId },
      select: {
        id: true,
        referralCode: true,
        myReferralCode: true,
        wallet: true,
      },
    });

    if (!currentUser || !currentUser.referralCode) break;

    const referredUser = await prisma.user.findUnique({
      where: { myReferralCode: currentUser.referralCode },
      select: {
        id: true,
        email: true,
        referralCode: true,
        myReferralCode: true,
        wallet: {
          select: {
            id: true,
            nativeWallet: true,
          },
        },
      },
    });

    if (referredUser) {
      referredUsers.push(referredUser);
      currentUserId = referredUser.id;
    } else {
      break;
    }
  }

  // Find up to 6 levels of referred users  *end => now 10 level

  // Calculate and distribute bonuses
  const bonusLevels = [
    userLevelBonus?.levelOne,
    userLevelBonus?.levelTwo,
    userLevelBonus?.levelThree,
    userLevelBonus?.levelFour,
    userLevelBonus?.levelFive,
    userLevelBonus?.levelSix,
    userLevelBonus?.levelSeven,
    userLevelBonus?.levelEight,
    userLevelBonus?.levelNine,
    userLevelBonus?.levelTen,
  ];

  // Perform all database operations in a transaction
  const result = await prisma.$transaction(async transactionClient => {
    const bonusPromises = referredUsers.map(
      (referredUser: any, index: number) => {
        const bonusAmount = (data?.stakeAmount / 100) * bonusLevels[index];

        const userId = referredUser.id;

        return Promise.all([
          transactionClient.wallet.update({
            where: { userId: userId },
            data: { icoWallet: { increment: bonusAmount } },
          }),
          transactionClient.stakeBonusHistory.create({
            data: {
              bonusAmount,
              email: stakingUser.email,
              level: (index + 1).toString(),
              userId,
            },
          }),
        ]);
      },
    );

    await Promise.all(bonusPromises);

    // Update user's wallet and create new stake entry
    let walletUpdatePromise;
    // console.log(data?.wallet?.toLowerCase());

    // icoWallet === myWallet

    if (data?.wallet?.toLowerCase() == 'mywallet') {
      walletUpdatePromise = transactionClient.wallet.update({
        where: { userId: user.id },
        data: {
          stakeWallet: { increment: data.stakeAmount },
          icoWallet: { decrement: data.stakeAmount },
        },
      });
    }

    if (data?.wallet?.toLowerCase() == 'nativewallet') {
      walletUpdatePromise = transactionClient.wallet.update({
        where: { userId: user.id },
        data: {
          stakeWallet: { increment: data.stakeAmount },
          nativeWallet: { decrement: data.stakeAmount },
        },
      });
    }
    // newicoWallet === icoWallet
    if (data?.wallet?.toLowerCase() == 'icowallet') {
      walletUpdatePromise = transactionClient.wallet.update({
        where: { userId: user.id },
        data: {
          stakeWallet: { increment: data.stakeAmount },
          newIcoWallet: { decrement: data.stakeAmount },
        },
      });
    }
    delete data.planId;
    // create new stake
    const newStakePromise = transactionClient.userStakeLogs.create({
      data: { ...data },
    });

    if (stakingUser.isActive == false) {
      await prisma.user.update({
        where: { id: stakingUser.id },
        data: {
          isActive: true,
        },
      });
    }

    const [walletUpdate, newStake] = await Promise.all([
      walletUpdatePromise,
      newStakePromise,
    ]);

    return { newStake, wallet: walletUpdate };
  });

  return result;
};

const getAllFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
  userId: string,
): Promise<IGenericResponse<UserStake[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const { ...filterData } = filters;
  filterData.userId = userId;
  filterData.isDeleted = false;
  const andCondations = [];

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
  const whereConditions: Prisma.UserStakeWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.userStake.findMany({
    where: whereConditions,
    skip,
    take: limit,
    include: {
      user: {
        select: {
          email: true,
        },
      },
    },
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : {
            createdAt: 'desc',
          },
  });
  const total = await prisma.userStake.count({
    where: {
      userId: userId,
      isDeleted: false,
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

const updateDataById = async (
  id: string,
  payload: Partial<UserStake>,
): Promise<UserStake> => {
  const find = prisma.stakeCoinPlan.findUnique({
    where: { id: id },
  });

  if (!find) {
    throw new ApiError(httpStatus.BAD_GATEWAY, 'not Found');
  }

  const result = await prisma.userStake.update({
    where: {
      id,
    },
    data: payload,
  });

  return result;
};

const getAllAdminData = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<UserStake[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;
  filterData.isDeleted = false;

  const andConditons: Prisma.UserStakeWhereInput[] = [];

  if (searchTerm) {
    andConditons.push({
      OR: [
        {
          user: {
            email: {
              contains: searchTerm,
              mode: 'insensitive',
            },
          },
        },
      ],
    });
  }

  if (Object.keys(filterData).length > 0) {
    andConditons.push({
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditons: Prisma.UserStakeWhereInput =
    andConditons.length > 0 ? { AND: andConditons } : {};

  const result = await prisma.userStake.findMany({
    where: whereConditons,
    include: {
      user: {
        select: {
          name: true,
          email: true,
          wallet: {
            select: {
              stakeWallet: true,
            },
          },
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

  const total = await prisma.userStake.count({
    where: {
      AND: [...(andConditons.length > 0 ? [{ AND: andConditons }] : [])],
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
const getAllDeletedAdminData = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<UserStake[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;
  filterData.isDeleted = true;

  const andConditons: Prisma.UserStakeWhereInput[] = [];

  if (searchTerm) {
    andConditons.push({
      OR: [
        {
          user: {
            email: {
              contains: searchTerm,
              mode: 'insensitive',
            },
          },
        },
      ],
    });
  }

  if (Object.keys(filterData).length > 0) {
    andConditons.push({
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditons: Prisma.UserStakeWhereInput =
    andConditons.length > 0 ? { AND: andConditons } : {};

  const result = await prisma.userStake.findMany({
    where: whereConditons,
    include: {
      user: {
        select: {
          name: true,
          email: true,
          wallet: {
            select: {
              stakeWallet: true,
            },
          },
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

  const total = await prisma.userStake.count({
    where: {
      AND: [...(andConditons.length > 0 ? [{ AND: andConditons }] : [])],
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

const softDeleteUserStake = async (id: string): Promise<UserStake | null> => {
  // Fetch the UserStake record and include the related Wallet details to simplify subsequent logic
  const userStake = await prisma.userStake.findUnique({
    where: { id },
    include: { user: { select: { id: true } } },
  });

  // Handle case where the record does not exist or is already soft-deleted
  if (!userStake) {
    throw new ApiError(httpStatus.NOT_FOUND, 'UserStake record not found');
  }

  if (userStake.isDeleted) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'User Stake record already deleted',
    );
  }

  const wallet = await prisma.wallet.findUniqueOrThrow({
    where: {
      userId: userStake.userId,
    },
  });

  if (userStake.stakeAmount > wallet?.stakeWallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Stake wallet is low');
  }

  // Update wallet balances within a transaction to ensure atomicity
  return await prisma.$transaction(async tansaction => {
    await tansaction.wallet.update({
      where: { userId: userStake.userId },
      data: {
        stakeWallet: {
          decrement: userStake.stakeAmount,
        },
        newIcoWallet: {
          increment: userStake.stakeAmount,
        },
      },
    });

    // Mark the UserStake record as deleted
    return tansaction.userStake.update({
      where: { id },
      data: { isDeleted: true, status: 'INACTIVE' },
    });
  });
};

const reactivateUserStake = async (id: string): Promise<UserStake | null> => {
  // Fetch the UserStake record and include related user ID to handle transaction logic
  const userStake = await prisma.userStake.findUnique({
    where: { id },
    include: { user: { select: { id: true } } },
  });
  console.log(userStake);

  if (!userStake) {
    throw new ApiError(httpStatus.NOT_FOUND, 'UserStake record not found');
  }

  if (!userStake.isDeleted) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'User Stake record is already active',
    );
  }

  const wallet = await prisma.wallet.findUniqueOrThrow({
    where: {
      userId: userStake.userId,
    },
  });
  console.log(wallet);

  if (userStake.stakeAmount > wallet.newIcoWallet) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Insufficient balance in ICO wallet',
    );
  }

  return await prisma.$transaction(async transaction => {
    await transaction.wallet.update({
      where: { userId: userStake.userId },
      data: {
        stakeWallet: { increment: userStake.stakeAmount },
        newIcoWallet: { decrement: userStake.stakeAmount },
      },
    });

    return transaction.userStake.update({
      where: { id },
      data: { isDeleted: false, status: 'ACTIVE' },
    });
  });
};

const findwallet = async (): Promise<any> => {
  const usersWithStakeWallet = await prisma.user.findMany({
    where: {
      userStake: {
        none: {}, // No UserStake exists
      },
      wallet: {
        stakeWallet: {
          gt: 0, // Stake wallet greater than 0
        },
      },
    },
    include: {
      wallet: true, // Include wallet data if needed
    },
  });

  return usersWithStakeWallet;
};

export const Services = {
  create,
  getAllFromDB,
  updateDataById,
  getAllAdminData,

  getAllDeletedAdminData,
  softDeleteUserStake,
  reactivateUserStake,
  // test
  findwallet,
};
