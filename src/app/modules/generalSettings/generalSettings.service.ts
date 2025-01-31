import { CoinSetting } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const create = async (data: CoinSetting): Promise<CoinSetting> => {
  const coinSetting = await prisma.coinSetting.findFirst();
  if (coinSetting) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Already exist');
  }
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
  const result = await prisma.coinSetting.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

const getClientAssets = async () => {
  const res = await prisma.setting.findMany();

  // Transform array of settings into a key-value data
  const settingsObject: { [key: string]: number } = res.reduce(
    (acc, setting) => {
      acc[setting.key] = setting.value;
      return acc;
    },
    {} as { [key: string]: number },
  );

  return settingsObject;
};

const storeClientAssets = async (data: {
  key: string | any;
  value: number;
}) => {
  const res = await prisma.setting.upsert({
    where: { key: data.key },
    update: { value: Number(data.value), updatedAt: new Date() },
    create: { key: data.key, value: Number(data.value) },
  });
  return res;
};

export const Services = {
  create,
  getAllFromDB,
  updateById,

  getClientAssets,
  storeClientAssets,
};
