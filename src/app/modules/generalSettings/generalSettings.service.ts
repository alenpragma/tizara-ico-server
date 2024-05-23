import { CoinSetting } from '@prisma/client';
import prisma from '../../../shared/prisma';

const create = async (data: CoinSetting): Promise<CoinSetting> => {
  console.log(data);
  // await prisma.coinSetting.deleteMany();
  const result = await prisma.coinSetting.create({
    data,
  });
  return result;
};

const getAllFromDB = async (): Promise<CoinSetting | null> => {
  const result = await prisma.coinSetting.findFirst();

  return result;
};

// return result;
const updateById = async (
  id: string,
  payload: Partial<CoinSetting>,
): Promise<CoinSetting> => {
  console.log(payload);

  const result = await prisma.coinSetting.update({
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
