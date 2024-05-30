import { DailyBonus } from '@prisma/client';
import prisma from '../../../shared/prisma';

const getAllFromDB = async (id: string): Promise<DailyBonus[] | null> => {
  const result = await prisma.dailyBonus.findMany({
    include: {
      userStake: true,
    },
  });
  return result;
};

const getAllForAdmin = async (): Promise<DailyBonus[] | null> => {
  const result = await prisma.dailyBonus.findMany({
    include: {
      user: true,
    },
  });
  return result;
};

export const Services = {
  getAllFromDB,
  getAllForAdmin,
};
