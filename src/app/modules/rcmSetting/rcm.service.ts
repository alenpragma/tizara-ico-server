import { RcmSetting } from '@prisma/client';
import prisma from '../../../shared/prisma';

const createRooms = async (data: RcmSetting): Promise<RcmSetting> => {
  console.log(data);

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

export const Services = {
  createRooms,
  getAllFromDB,
  updateRoomById,
};
