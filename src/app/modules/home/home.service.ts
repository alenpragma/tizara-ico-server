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

const finduser = async (): Promise<Wallet | null> => {
  const result = await prisma.wallet.findFirst({
    where: {
      newIcoWallet: {
        lt: 0,
      },
    },
  });
  return result;
};

export const Services = {
  getWalletById,
  getWalleCount,
  updateWalletById,
  getAdminPanelCounts,
  finduser,
};

// {
//   "statusCode": 200,
//   "success": true,
//   "message": "successfully finds",
//   "data": {
//     "id": "d0d61349-d9ae-41a4-9ddb-42a6c26a1272",
//     "depositWallet": 0,
//     "icoWallet": -80000000,
//     "nativeWallet": 100,
//     "stakeWallet": 80000000,
//     "newIcoWallet": 0,
//     "nftWallet": 0,
//     "createdAt": "2024-08-24T16:52:20.853Z",
//     "updatedAt": "2024-08-24T16:52:20.853Z",
//     "userId": "4dbfe08f-e2f3-4485-ab4d-b14d3ce12470"
//   }
// }
