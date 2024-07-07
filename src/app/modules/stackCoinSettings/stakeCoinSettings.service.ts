import { Prisma, StakeCoinPlan } from '@prisma/client';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { IFilterRequest } from './stakeCoinSettings.interface';

const create = async (data: StakeCoinPlan): Promise<StakeCoinPlan> => {
  const result = await prisma.stakeCoinPlan.create({
    data,
  });
  return result;
};

// const getAllFromDB = async (): Promise<StakeCoinPlan[]> => {
//   const result = await prisma.stakeCoinPlan.findMany();
//   return result;
// };

const getAllFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<StakeCoinPlan[]> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;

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
  const whereConditions: Prisma.StakeCoinPlanWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.stakeCoinPlan.findMany({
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

const updateDataById = async (
  id: string,
  payload: Partial<StakeCoinPlan>,
): Promise<StakeCoinPlan> => {
  const result = await prisma.stakeCoinPlan.update({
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
