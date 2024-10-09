import { ProfitBountyBonusLevel, ProfitBountyHistory } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';

const create = async (
  data: ProfitBountyBonusLevel,
): Promise<ProfitBountyBonusLevel> => {
  const rcmData = await prisma.profitBountyBonusLevel.findFirst();

  if (rcmData) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Profit bounty data already exist',
    );
  }

  const result = await prisma.profitBountyBonusLevel.create({
    data,
  });

  return result;
};

const getAllFromDB = async (): Promise<ProfitBountyBonusLevel[]> => {
  const result = await prisma.profitBountyBonusLevel.findMany({});

  return result;
};

const updateDataById = async (
  id: string,
  payload: Partial<ProfitBountyBonusLevel>,
): Promise<ProfitBountyBonusLevel> => {
  const result = await prisma.profitBountyBonusLevel.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

const getAllHistoryFromDB = async (
  id: string,
  options: IPaginationOptions,
): Promise<IGenericResponse<ProfitBountyHistory[]>> => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'user not founr');
  }
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.profitBountyHistory.findMany({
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

  const total = await prisma.profitBountyHistory.count({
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
): Promise<IGenericResponse<ProfitBountyHistory[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.profitBountyHistory.findMany({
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

  const total = await prisma.dailyBonus.count({});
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
  create,
  getAllFromDB,
  updateDataById,

  // for history
  getAllHistoryFromDB,
  getAllAdminHistoryFromDB,
};
