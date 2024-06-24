import { User } from '@prisma/client';
import prisma from '../../../shared/prisma';

const getAllFromDB = async (): Promise<User[]> => {
  const result = await prisma.user.findMany({});

  return result;
};

const updateRoomById = async (
  id: string,
  payload: Partial<User>,
): Promise<User> => {
  const result = await prisma.user.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

export const Services = {
  getAllFromDB,
  updateRoomById,
};
