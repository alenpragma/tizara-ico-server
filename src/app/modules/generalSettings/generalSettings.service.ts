import { GeneralSetting } from '@prisma/client';
import prisma from '../../../shared/prisma';

const create = async (data: GeneralSetting): Promise<GeneralSetting> => {
  console.log(data);

  const prev = await prisma.generalSetting.findFirst();

  const result = await prisma.generalSetting.update({
    where: {
      id: prev!.id,
    },
    data: {
      coinPrice: 0.005,
    },
  });
  return result;
};

const getAllFromDB = async (): Promise<GeneralSetting[]> => {
  const result = await prisma.generalSetting.findMany();

  return result;
};

// return result;
const updateById = async (
  id: string,
  payload: Partial<GeneralSetting>,
): Promise<GeneralSetting> => {
  const result = await prisma.generalSetting.update({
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
