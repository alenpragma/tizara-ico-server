import { Prisma, UserStake } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { IFilterRequest } from './usersStake.interface';

const create = async (data: any, user: any): Promise<any> => {
  data.userId = user.id;

  // Fetch the staking plan and user wallet
  const [userPlan, userWallet, userLevelBonus] = await Promise.all([
    prisma.stakeCoinPlan.findUnique({
      where: { id: data.planId },
    }),
    prisma.wallet.findUnique({
      where: { userId: user.id },
    }),
    prisma.stakeBonusLevel.findFirst({}),
  ]);
  console.log(userWallet, userPlan, userLevelBonus);

  if (!userWallet || !userPlan) {
    throw new ApiError(httpStatus.BAD_GATEWAY, 'Server Error');
  }

  if (userWallet?.nativeWallet < data?.stakeAmount) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'insufficient balance');
  }

  if (userPlan.minimum < data.stakeAmount) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Your stake Amount  is low');
  }

  if (!userLevelBonus) {
    throw new ApiError(httpStatus.BAD_GATEWAY, 'Bonus levels not Found');
  }

  // Find up to three levels of referred users
  const referredUsers: any = [];
  let currentUserId = user.id;

  for (let level = 0; level < 3; level++) {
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
        email: true, // Include any other fields you need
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

  // Calculate and distribute bonuses
  const bonusLevels = [
    userLevelBonus.levelOne,
    userLevelBonus.levelTwo,
    userLevelBonus.levelThree,
  ];

  const result = await prisma.$transaction(async transactionClient => {
    // Distribute bonuses and create bonus history
    for (let i = 0; i < referredUsers.length; i++) {
      const bonusAmount = bonusLevels[i];
      const userId = referredUsers[i].id;

      await transactionClient.wallet.update({
        where: { userId: userId },
        data: { nativeWallet: { increment: bonusAmount } },
      });

      await transactionClient.stakeBonusHistory.create({
        data: {
          bonusAmount,
          email: referredUsers[i].email,
          level: (i + 1).toString(),
          userId,
        },
      });

      // Optionally, log the bonus distribution for auditing
      console.log(
        `Distributed bonus of ${bonusAmount} to user ${referredUsers[i].email} at level ${i + 1}`,
      );
    }

    // Update user's wallet and create new stake entry
    const walletUpdate = await transactionClient.wallet.update({
      where: { userId: user.id },
      data: {
        stakeWallet: { increment: data.stakeAmount },
        nativeWallet: { decrement: data.stakeAmount },
      },
    });

    const newStake = await transactionClient.userStake.create({
      data: { ...data, planId: undefined },
    });

    return { newStake, wallet: walletUpdate };
  });

  return result;
};

const getAllFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
  userId: string,
): Promise<UserStake[]> => {
  const { searchTerm, ...filterData } = filters;
  filterData.userId = userId;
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

  return result;
};

const updateDataById = async (
  id: string,
  payload: Partial<UserStake>,
): Promise<UserStake> => {
  const result = await prisma.userStake.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

export const Services = {
  create,
  getAllFromDB,
  updateDataById,
};
