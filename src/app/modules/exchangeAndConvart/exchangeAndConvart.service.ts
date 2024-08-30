import { Wallet } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const exchangeToMyWalletService = async (
  user: any,
  data: any,
): Promise<any> => {
  const findUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
  });
  if (findUser?.isKycVerifyed == false) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You are not KYC Verified');
  }

  if (!user || !user.id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found!');
  }

  const wallet = await prisma.wallet.findUnique({
    where: {
      userId: user.id,
    },
  });

  if (!wallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Wallet Not Found!');
  }

  // const settings = await prisma.convartAndExchangeSettings.findFirst();

  // if (!settings) {
  //   throw new ApiError(
  //     httpStatus.INTERNAL_SERVER_ERROR,
  //     'Exchange settings not found!',
  //   );
  // }
  const settings = {
    exchangeLimit: 10,
    exchangeFee: 0,
    exchangeCooldownPeriodDays: 10,
  };

  const eligibleAmount = Math.min(
    (wallet.newIcoWallet / 100) * settings.exchangeLimit,
    wallet.newIcoWallet,
  );
  console.log(eligibleAmount, 'eligibleAmount');

  // Apply exchange fee if applicable
  const amountAfterFee = settings.exchangeFee
    ? parseFloat(
        (data.amount - (data.amount * settings.exchangeFee) / 100).toFixed(4),
      )
    : parseFloat(data.amount);

  console.log(data.amount, eligibleAmount, 'eligibleAmount');

  // Check if the user is trying to exchange more than allowed
  if (data.amount > eligibleAmount.toFixed(2)) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `You can only exchange up to ${eligibleAmount} tokens.`,
    );
  }
  console.log(amountAfterFee, 'amountAfterFee');

  // Check if the user has exchanged within the cooldown period
  const lastExchange = await prisma.exchangeHistory.findFirst({
    where: {
      userId: user.id,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  if (
    lastExchange &&
    lastExchange.createdAt >
      new Date(
        Date.now() - settings.exchangeCooldownPeriodDays * 24 * 60 * 60 * 1000,
      )
  ) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `You can only exchange once every ${settings.exchangeCooldownPeriodDays} days.`,
    );
  }

  // Proceed to update the wallet
  const updatedWallet = await prisma.wallet.update({
    where: {
      id: wallet.id,
    },
    data: {
      newIcoWallet: {
        increment: -amountAfterFee,
      },
      icoWallet: {
        increment: Number(amountAfterFee),
      },
    },
  });

  // Record the exchange in the history
  const exchangeHistory = await prisma.exchangeHistory.create({
    data: {
      userId: user.id,
      amount: amountAfterFee,
      wallet: wallet.id,
    },
  });

  return {
    updatedWallet,
    exchangeHistory,
  };
};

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
  exchangeToMyWalletService,

  //
  getWalletById,
  getWalleCount,
  updateWalletById,
  getAdminPanelCounts,
};
