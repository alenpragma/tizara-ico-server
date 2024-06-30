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

const getWalleCount = async (): Promise<any> => {
  const result = await prisma.wallet.aggregate({
    _sum: {
      depositWallet: true,
      icoWallet: true,
      nativeWallet: true,
      stakeWallet: true,
    },
  });

  return result._sum;
};

export const Services = {
  getWalletById,
  getWalleCount,
};
