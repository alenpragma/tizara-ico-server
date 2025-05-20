import { Prisma } from '@prisma/client';
import { endOfMonth, startOfMonth } from 'date-fns';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { RcmUserSearchableFields } from './specialRcm.constants';
import { IFilterRequest } from './specialRcm.interface';
import { getAllTeamTotalStake, getMyRefferUsersWithPayment } from './utils';

interface IPayment {
  id: string;
  payAmountNum: number | null;
  userId: string;
}

interface IUser {
  id: string;
  name: string;
  email: string;
  referralCode: string;
  myReferralCode: string;
  createdAt: Date;
  payment: IPayment[];
}


const lastRefferers = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
  user: any,
): Promise<IGenericResponse<IUser[]>> => {
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const findUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      email: true,
      myReferralCode: true,
      referralCode: true,
      specialRcmAt: true,
      isSpecialRcm: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!findUser || !findUser.specialRcmAt || !findUser.isSpecialRcm) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Access denied: User not eligible for special referral data.');
  }

  // Calculate effective start date
  const twoMonthsAgo = new Date();
  twoMonthsAgo.setMonth(twoMonthsAgo.getMonth() - 2);
  const effectiveStartDate = findUser.specialRcmAt > twoMonthsAgo
    ? findUser.specialRcmAt
    : twoMonthsAgo;

  const andConditions: Prisma.UserWhereInput[] = [
    {
      createdAt: {
        gte: effectiveStartDate,
        lte: new Date(),
      },
      referralCode: findUser.myReferralCode,
    },
  ];

  // Search filter
  if (searchTerm) {
    andConditions.push({
      OR: RcmUserSearchableFields.map(field => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }

  // Filter data
  if (Object.keys(filterData).length > 0) {
    andConditions.push({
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
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.user.findMany({
    where: whereConditions,
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : { createdAt: 'desc' },
    select: {
      id: true,
      name: true,
      email: true,
      referralCode: true,
      myReferralCode: true,
      createdAt: true,
      payment: {
        where: {
          status: 'APPROVE',
          createdAt: {
            gte: effectiveStartDate,
            lte: new Date(),
          },
        },
        select: {
          id: true,
          userId: true,
          payAmountNum: true,
          createdAt: true,
          updatedAt: true,
        },
      },
      deposit: {
        where: {
          status: 'APPROVE',
          createdAt: {
            gte: effectiveStartDate,
            lte: new Date(),
          },
        },
        select: {
          id: true,
          userId: true,
          amount: true,
          createdAt: true,
          updatedAt: true,
        },
      },
    },
  });

  const total = await prisma.user.count({
    where: whereConditions,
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
  // console.log(findUser, 'findUser');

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

const updateOneInDB = async (id: string, data: any): Promise<any> => {
  const { isSpecialRcm } = data;

  const updatedData: any = {
    isSpecialRcm,
  };

  const findUser = await prisma.user.findFirst({
    where: {
      id,
    },
    select: {
      id: true,
      name: true,
      email: true,
      isSpecialRcm: true,
      specialRcmAt: true,
    },
  });
  if (!findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User not found');
  }
  if (isSpecialRcm == true) {
    updatedData.specialRcmAt = new Date();
  }

  const result = await prisma.user.update({
    where: {
      id: findUser.id,
    },
    data: updatedData,
    select: {
      name: true,
      email: true,
      isSpecialRcm: true,
      specialRcmAt: true,
    },
  });

  return result;
};

const withdrawRcmWalletData = async (user: any, data: any): Promise<any> => {
  const now = new Date();

  // Fetch root user details
  const rootUser = await prisma.user.findUnique({
    where: { id: user.id },
    select: {
      id: true,
      name: true,
      email: true,
      referralCode: true,
      myReferralCode: true,
      referralCount: true,
      isSpecialRcm: true,
      specialRcmAt: true,
      createdAt: true,
    },
  });

  if (!rootUser || !rootUser.isSpecialRcm) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You are not a special RCM.');
  }

  // Check if the user already withdrew this month
  const currentMonthStart = startOfMonth(now);
  const currentMonthEnd = endOfMonth(now);

  const existingWithdrawal = await prisma.rcmWalletWithdraw.findFirst({
    where: {
      userId: rootUser.id,
      createdAt: {
        gte: currentMonthStart,
        lte: currentMonthEnd,
      },
    },
  });

  if (existingWithdrawal) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'You have already made a withdrawal this month.',
    );
  }

  // Fetch referrals and stake

  const userAndDeposit = await getMyRefferUsersWithPayment(rootUser);
  // console.log(userAndDeposit, 'userAndDeposit');

  //  find team stake and
  const teamStakeSum: {
    currentMonthStakeSumTotal: number;
    lastMonthStakeSumTotal: number;
    lastMonthNFTSum: number;
  } = await getAllTeamTotalStake(rootUser);

  //  find settings
  const setting = await prisma.setting.findMany({
    where: {
      key: {
        in: [
          'minDepositedUser',
          'totalTeamStake',
          'specialRcmReward',
          'minNftPurchase',
        ],
      },
    },
  });

  // Convert values from string to number
  const minDepositedUser = Number(
    setting.find(s => s.key === 'minDepositedUser')?.value || 100,
  );
  const totalTeamDeposit = Number(
    setting.find(s => s.key === 'totalTeamStake')?.value || 3000000,
  );
  const specialRcmReward = Number(
    setting.find(s => s.key === 'specialRcmReward')?.value || 0,
  );

  const minNftPurchase = Number(
    setting.find(s => s.key === 'minNftPurchase')?.value || 100000,
  );
  // console.log(userAndDeposit.length, 'userAndDeposit');
  // console.log(teamStakeSum.lastMonthStakeSumTotal);
  // console.log(teamStakeSum.lastMonthNFTSum);

  if (
    userAndDeposit.length >= minDepositedUser &&
    teamStakeSum.lastMonthStakeSumTotal >= totalTeamDeposit &&
    teamStakeSum.lastMonthNFTSum >= minNftPurchase
  ) {
    const findWallet = await prisma.wallet.findUniqueOrThrow({
      where: {
        userId: rootUser.id,
      },
    });

    if (findWallet?.rcmWallet < specialRcmReward) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Rcm wallet is low contruct with admin',
      );
    }

    await prisma.rcmWalletWithdraw.create({
      data: {
        amount: specialRcmReward,
        recived: specialRcmReward,
        fee: 0,
        userId: rootUser.id,
      },
    });
    await prisma.wallet.update({
      where: {
        userId: rootUser.id,
      },
      data: {
        icoWallet: {
          increment: specialRcmReward,
        },
        rcmWallet: {
          decrement: specialRcmReward,
        },
      },
    });
    return;
  } else {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Withdrawal not allowed. Requirements: Minimum Team Stake: ${totalTeamDeposit} Referred Depositors: ${minDepositedUser} Minimum NFT Purchase: $${minNftPurchase}`,
    );
  }
};

export const Services = {
  lastRefferers,
  getAllFromDB,
  updateOneInDB,

  withdrawRcmWalletData,
};
