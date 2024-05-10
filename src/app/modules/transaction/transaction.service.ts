import { RcmSetting, TransactionHistory } from '@prisma/client';
import prisma from '../../../shared/prisma';

const createRooms = async (data: RcmSetting): Promise<RcmSetting> => {
  const result = await prisma.rcmSetting.create({
    data,
  });
  return result;
};

const getAllFromDB = async (email: string): Promise<TransactionHistory[]> => {
  const userId = await prisma.user.findUnique({
    where: {
      email: email,
    },
  });
  console.log(email, userId);

  const result = await prisma.transactionHistory.findMany({
    where: {
      userId: userId?.id,
    },
  });

  return result;
};

const getAllFromDBForAdmin = async (): Promise<TransactionHistory[]> => {
  const result = await prisma.transactionHistory.findMany({
    include: {
      user: {
        select: {
          email: true,
          name: true,
        },
      },
    },
  });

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
  getAllFromDBForAdmin,
  updateRoomById,
};
