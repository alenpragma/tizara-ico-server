import { Wallet } from '@prisma/client';
import prisma from '../../../shared/prisma';

const getWalletById = async (id: string): Promise<Wallet | null> => {
  const result = await prisma.wallet.findFirst({
    where: {
      userId: id,
    },
  });
  return result;
};

export const Services = {
  getWalletById,
};
