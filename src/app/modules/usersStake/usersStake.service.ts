import { Prisma, UserStake } from '@prisma/client';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { IFilterRequest } from './usersStake.interface';

const create = async (data: any, user: any): Promise<any> => {
  data.userId = user.id;
  console.log(data, 'stake data');

  const userPlan = await prisma.stakeCoinPlan.findUnique({
    where: {
      id: data.planId,
    },
  });
  console.log(userPlan, 'userplan');

  const userWallet = await prisma.wallet.findUnique({
    where: {
      userId: user.id,
    },
  });
  console.log(userWallet, 'userWallet');

  const { planId, ...rest } = data;
  console.log(rest);

  const res = await prisma.$transaction(async transactionClient => {
    const wallet = await transactionClient.wallet.update({
      where: {
        userId: user.id,
      },
      data: {
        stakeWallet: {
          increment: data.stakeAmount,
        },
        nativeWallet: {
          decrement: data.stakeAmount,
        },
      },
    });

    const newStake = await transactionClient.userStake.create({
      data: rest,
    });
    return { newStake, wallet };
  });

  return res;
};

const getAllFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<UserStake[]> => {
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
  const whereConditions: Prisma.UserStakeWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.userStake.findMany({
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
