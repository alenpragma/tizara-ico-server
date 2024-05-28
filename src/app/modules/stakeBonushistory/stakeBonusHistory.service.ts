import { Prisma, StakeBonusHistory } from '@prisma/client';
import { JwtPayload } from 'jsonwebtoken';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { IFilterRequest } from './stakeBonusHistory.interface';

const create = async (data: StakeBonusHistory): Promise<StakeBonusHistory> => {
  const result = await prisma.stakeBonusHistory.create({
    data,
  });
  return result;
};

const getAllFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
  user: JwtPayload | null,
): Promise<StakeBonusHistory[]> => {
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
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : {
            createdAt: 'desc',
          },
  });

  return result;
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
};
