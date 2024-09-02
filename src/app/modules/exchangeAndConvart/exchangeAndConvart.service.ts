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

  const settings = await prisma.convartAndExchangeSettings.findFirst();

  if (!settings || !settings.exchangeLimit) {
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'Exchange settings not found!',
    );
  }
  // const settings = {
  //   exchangeLimit: 20,
  //   exchangeFee: 0,
  //   exchangeCooldownPeriodDays: 30,
  // };

  const eligibleAmount = Math.min(
    (wallet.newIcoWallet / 100) * settings?.exchangeLimit ?? 0,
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
const convartToMyWalletService = async (user: any, data: any): Promise<any> => {
  // Check if user exists
  const findUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
  });

  if (!findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found!');
  }

  // Check if coin settings are available
  const coinSetting = await prisma.coinSetting.findFirst();
  console.log(coinSetting);

  if (!coinSetting) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Tizara Coin price not found');
  }

  // Calculate total Tizara coins based on the USD value and coin price
  const totalCoin = data.usd / coinSetting.coinPrice;

  // Ensure KYC verification
  if (findUser.isKycVerifyed == false) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You are not KYC Verified');
  }

  // Check wallet existence
  const wallet = await prisma.wallet.findUnique({
    where: {
      userId: user.id,
    },
  });
  if (!wallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Wallet Not Found!');
  }

  if (data.usd == 0) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'NFT Wallet is low !');
  }

  // // Load conversion settings
  // const settings = {
  //   convartLimit: 20,
  //   convartFee: 0,
  //   convartCooldownPeriodDays: 30,
  // };

  // // Calculate eligible amount for conversion
  // const eligibleAmount = Math.min(
  //   (wallet.nftWallet / 100) * settings.convartLimit,
  //   wallet.nftWallet,
  // );

  // // Apply conversion fee if applicable
  // const amountAfterFee = settings.convartFee
  //   ? parseFloat((data.usd - (data.usd * settings.convartFee) / 100).toFixed(4))
  //   : parseFloat(data.usd);

  // // Check if the user is trying to convert more than allowed
  // if (data.usd > eligibleAmount) {
  //   throw new ApiError(
  //     httpStatus.BAD_REQUEST,
  //     `You can only convert up to ${eligibleAmount.toFixed(2)} USD.`,
  //   );
  // }

  // // Check if the user has converted within the cooldown period
  // const lastConversion = await prisma.convartHistory.findFirst({
  //   where: {
  //     userId: user.id,
  //   },
  //   orderBy: {
  //     createdAt: 'desc',
  //   },
  // });

  // if (
  //   lastConversion &&
  //   lastConversion.createdAt >
  //     new Date(
  //       Date.now() - settings.convartCooldownPeriodDays * 24 * 60 * 60 * 1000,
  //     )
  // ) {
  //   throw new ApiError(
  //     httpStatus.BAD_REQUEST,
  //     `You can only convert once every ${settings.convartCooldownPeriodDays} days.`,
  //   );
  // }

  // Update the wallet
  const updatedWallet = await prisma.wallet.update({
    where: {
      id: wallet.id,
    },
    data: {
      nftWallet: {
        decrement: data.usd,
      },
      icoWallet: {
        increment: totalCoin, // Increase the ICO wallet with converted coins
      },
    },
  });

  // Record the conversion in the history
  const convartHistory = await prisma.convartHistory.create({
    data: {
      userId: user.id,
      amount: totalCoin,
      desc: totalCoin.toString(),
      wallet: wallet.id,
    },
  });

  return {
    updatedWallet,
    convartHistory,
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
  convartToMyWalletService,

  //
  getWalletById,
  getWalleCount,
  updateWalletById,
  getAdminPanelCounts,
};
