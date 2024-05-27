import { StakeBonusLevel } from '@prisma/client';
import prisma from '../../../shared/prisma';

const create = async (data: StakeBonusLevel): Promise<StakeBonusLevel> => {
  console.log(data);
  const result = await prisma.stakeBonusLevel.create({
    data,
  });
  return result;
};

const getAllFromDB = async (): Promise<StakeBonusLevel | null> => {
  const result = await prisma.stakeBonusLevel.findFirst();

  return result;
};

// return result;
const updateById = async (
  id: string,
  payload: Partial<StakeBonusLevel>,
): Promise<StakeBonusLevel> => {
  console.log(payload);

  const result = await prisma.stakeBonusLevel.update({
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
  updateById,
};
