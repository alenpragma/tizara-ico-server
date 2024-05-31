import { DailyBonus } from '@prisma/client';
import prisma from '../../../shared/prisma';

const getAllFromDB = async (id: string): Promise<DailyBonus[] | null> => {
  const result = await prisma.dailyBonus.findMany({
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
  });
  return result;
};

const getAllForAdmin = async (): Promise<DailyBonus[] | null> => {
  console.log('adasdsdf');

  const result = await prisma.dailyBonus.findMany({
    include: {
      userStake: true,
      user: {
        select: {
          email: true,
        },
      },
    },
  });
  return result;
};

export const Services = {
  getAllFromDB,
  getAllForAdmin,
};
