import { GeneralSetting } from '@prisma/client';
import prisma from '../../../shared/prisma';

const create = async (data: GeneralSetting): Promise<GeneralSetting> => {
  console.log(data);
  await prisma.generalSetting.deleteMany();
  const result = await prisma.generalSetting.create({
    data,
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
  console.log(payload);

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
