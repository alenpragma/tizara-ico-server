/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  DailyStakeLogsBonus,
  Prisma,
  StakeLogsBountyHistory,
  UserStakeLogs,
} from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { IFilterRequest } from './usersStakeLogs.interface';

/**
 *
 * @api {get}
 * @apiExample ../api/v1/stake-logs
 * @access USER
 *
 */

const getAllFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
  userId: string,
): Promise<IGenericResponse<UserStakeLogs[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const { ...filterData } = filters;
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
  const whereConditions: Prisma.UserStakeLogsWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.userStakeLogs.findMany({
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
  const total = await prisma.userStakeLogs.count({
    where: {
      userId: userId,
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

/**
 *
 * @api {get}
 * @apiExample ../api/v1/stake-logs
 * @access ADMIN
 *
 */

const getAllAdminData = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<UserStakeLogs[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;

  const andConditons: Prisma.UserStakeLogsWhereInput[] = [];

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
  const whereConditons: Prisma.UserStakeLogsWhereInput =
    andConditons.length > 0 ? { AND: andConditons } : {};

  const result = await prisma.userStakeLogs.findMany({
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

  const total = await prisma.userStakeLogs.count({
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

// logs reword
const getAllLogsRewordFromDB = async (
  id: string,
  options: IPaginationOptions,
): Promise<IGenericResponse<DailyStakeLogsBonus[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.dailyStakeLogsBonus.findMany({
    where: {
      userId: id,
    },
    include: {
      userStake: true,
      user: {
        select: {
          email: true,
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
  const total = await prisma.dailyStakeLogsBonus.count({
    where: {
      userId: id,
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

const getAllLogsRewordForAdmin = async (
  filters: {
    searchTerm?: string;
  },
  options: IPaginationOptions,
): Promise<IGenericResponse<DailyStakeLogsBonus[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;
  const andConditions = [];

  if (searchTerm) {
    andConditions.push({
      OR: ['email'].map(field => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }

  if (Object.keys(filterData).length > 0) {
    andConditions.push({
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditons: Prisma.DailyStakeLogsBonusWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.dailyStakeLogsBonus.findMany({
    where: whereConditons,
    include: {
      userStake: true,
      user: {
        select: {
          email: true,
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

  const total = await prisma.dailyBonus.count();

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

const getAllHistoryFromDB = async (
  id: string,
  options: IPaginationOptions,
): Promise<IGenericResponse<StakeLogsBountyHistory[]>> => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'user not founr');
  }
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.stakeLogsBountyHistory.findMany({
    where: {
      userId: id,
    },
    include: {
      dailyBonus: {
        include: {
          userStake: {
            select: {
              userId: true,
              planName: true,
              duration: true,
              user: {
                select: {
                  email: true,
                  name: true,
                },
              },
            },
          },
        },
      },
    },
    skip,
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
  });

  const total = await prisma.stakeLogsBountyHistory.count({
    where: {
      userId: id,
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

const getAllAdminHistoryFromDB = async (
  options: IPaginationOptions,
): Promise<IGenericResponse<StakeLogsBountyHistory[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.stakeLogsBountyHistory.findMany({
    include: {
      dailyBonus: {
        include: {
          userStake: {
            select: {
              userId: true,
              planName: true,
              duration: true,
              user: {
                select: {
                  email: true,
                  name: true,
                },
              },
            },
          },
        },
      },
    },
    skip,
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
  });

  const total = await prisma.stakeLogsBountyHistory.count({});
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
  getAllFromDB,
  getAllAdminData,

  getAllLogsRewordFromDB,
  getAllLogsRewordForAdmin,
  //
  getAllHistoryFromDB,
  getAllAdminHistoryFromDB,
};
