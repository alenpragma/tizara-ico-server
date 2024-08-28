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

const updateWalletById = async () => {};

const getWalleCount = async (): Promise<any> => {
  const result = await prisma.wallet.aggregate({
    _sum: {
      depositWallet: true,
      icoWallet: true,
      nativeWallet: true,
      stakeWallet: true,
      newIcoWallet: true,
      nftWallet: true,
    },
  });

  return result._sum;
};

const getAdminPanelCounts = async (): Promise<any> => {
  const [
    userCount,
    transactionHistoryCount,
    depositCount,
    buyCoinHistoryCount,
    userStakeCount,
    stakeBonusHistoryCount,
    dailyBonusCount,
    nftPurchesHistoryCount,
    nftWalletCount,
    nftPurchaseLevelBonusHistoryCount,
    nftDailyRoiHistoryCount,
    profitBountyHistoryCount,
    walletCount,
  ] = await Promise.all([
    prisma.user.count(),
    prisma.transactionHistory.count(),
    prisma.depositRequest.count(),
    prisma.buyCoinHistory.count(),
    prisma.userStake.count(),
    prisma.stakeBonusHistory.count(),
    prisma.dailyBonus.count(),
    prisma.nftPurchesHistory.count(),
    prisma.nftWallet.count(),
    prisma.nftPurchaseLevelBonusHistory.count(),
    prisma.nftDailyRoiHistory.count(),
    prisma.profitBountyHistory.count(),
    prisma.wallet.aggregate({
      _sum: {
        depositWallet: true,
        icoWallet: true,
        nativeWallet: true,
        stakeWallet: true,
        newIcoWallet: true,
        nftWallet: true,
      },
    }),
  ]);

  return {
    userCount,
    transactionHistoryCount,
    depositCount,
    buyCoinHistoryCount,
    userStakeCount,
    stakeBonusHistoryCount,
    dailyBonusCount,
    nftPurchesHistoryCount,
    nftWalletCount,
    nftPurchaseLevelBonusHistoryCount,
    nftDailyRoiHistoryCount,
    profitBountyHistoryCount,
    walletSums: walletCount._sum,
  };
};

export const Services = {
  getWalletById,
  getWalleCount,
  updateWalletById,
  getAdminPanelCounts,
};
