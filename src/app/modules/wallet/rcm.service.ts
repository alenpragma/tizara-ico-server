import { RcmSetting, Wallet } from '@prisma/client';
import prisma from '../../../shared/prisma';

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

const getWalletById = async (id: string): Promise<Wallet | null> => {
  const result = await prisma.wallet.findUnique({
    where: {
      userId: id,
    },
  });
  return result;
};

export const Services = {
  getWalletById,
};
