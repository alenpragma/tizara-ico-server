/* eslint-disable @typescript-eslint/no-explicit-any */
import { Prisma, StakeBonusHistory } from '@prisma/client';
import { JwtPayload } from 'jsonwebtoken';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { levelBonusHistorySearchableFields } from './levelBonus.constants';

/**
 * Create a new StakeBonusHistory record in the database.
 *
 * @param data - The data to be used for creating the StakeBonusHistory record.
 * @returns A promise that resolves to the created StakeBonusHistory record.
 *
 * API URL: https://api.example.com/stake-bonus-history
 */

const create = async (data: StakeBonusHistory): Promise<StakeBonusHistory> => {
  const result = await prisma.stakeBonusHistory.create({
    data,
  });
  return result;
};

const getAllFromDB = async (
  filters: {
    searchTerm?: string | undefined;
    userId?: string | undefined;
    level?: string | undefined;
  },
  options: IPaginationOptions,
  user: JwtPayload | null,
): Promise<IGenericResponse<StakeBonusHistory[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;

  filterData.userId = user!.id;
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
  const whereConditions: Prisma.StakeBonusHistoryWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.stakeBonusHistory.findMany({
    where: whereConditions,
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : {
            createdAt: 'desc',
          },
  });
  const total = await prisma.stakeBonusHistory.count({
    where: {
      userId: user!.id,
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

const getAllForAdmin = async (
  filters: {
    searchTerm?: string | undefined;
    userId?: string | undefined;
    email?: string | undefined;
    level?: string | undefined;
  },
  options: IPaginationOptions,
): Promise<IGenericResponse<StakeBonusHistory[]>> => {
  console.log(filters, options);

  // paginations
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  // search data
  const { searchTerm, ...filterData } = filters;
  // console.log(filterData);

  const andCondations = [];
  if (searchTerm) {
    andCondations.push({
      OR: levelBonusHistorySearchableFields.map(field => ({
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
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditions: Prisma.StakeBonusHistoryWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.stakeBonusHistory.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          email: true,
          name: true,
          id: true,
          wallet: true,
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
  const total = await prisma.stakeBonusHistory.count();
  // console.log(result);

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

// return result;
const updateDataById = async (
  id: string,
  payload: Partial<StakeBonusHistory>,
): Promise<StakeBonusHistory> => {
  const result = await prisma.stakeBonusHistory.update({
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
  getAllForAdmin,
};
