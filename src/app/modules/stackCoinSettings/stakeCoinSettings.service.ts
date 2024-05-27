import { StakeCoinPlan } from '@prisma/client';
import prisma from '../../../shared/prisma';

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

const getAllFromDB = async (): Promise<StakeCoinPlan[]> => {
  const result = await prisma.stakeCoinPlan.findMany({});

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
