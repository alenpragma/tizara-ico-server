import { RcmSetting } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const create = async (data: RcmSetting): Promise<RcmSetting> => {
  const rcmData = await prisma.rcmSetting.findFirst();
  if (rcmData) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'rcm data already exist');
  }

  const result = await prisma.rcmSetting.create({
    data,
  });

  return result;
};

const getAllFromDB = async (): Promise<RcmSetting[]> => {
  const result = await prisma.rcmSetting.findMany({});

  return result;
};

const updateRoomById = async (
  id: string,
  payload: Partial<RcmSetting>,
): Promise<RcmSetting> => {
  const result = await prisma.rcmSetting.update({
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
    update: { value: data.value, updatedAt: new Date() },
    create: { key: data.key, value: data.value },
  });
  return res;
};

export const Services = {
  create,
  getAllFromDB,
  updateRoomById,

  getClientAssets,
  storeClientAssets,
};
