import { BuyCoinHistory } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const create = async (
  data: BuyCoinHistory,
  userId: string,
): Promise<BuyCoinHistory> => {
  console.log(data, userId);

  const coinSettings = await prisma.coinSetting.findFirst();
  if (!coinSettings) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Token details not foind');
  }

  if (
    data.coinAmount > coinSettings.maxCoin ||
    data.coinAmount < coinSettings.minCoin
  ) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You can not buy this amount!');
  }

  // find user wallet
  const wallet = await prisma.wallet.findUnique({
    where: {
      userId: userId,
    },
  });
  if (!wallet) {
    throw new ApiError(httpStatus.NOT_FOUND, 'wallet not abailable');
  }
  console.log(data.totalPrice, wallet?.depositWallet);

  if (data.totalPrice > wallet?.depositWallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'insufficient balance');
  }

  const depositWalletValue = wallet.depositWallet - data.totalPrice;
  const icoWallet = wallet.icoWallet + data.totalPrice;

  // update uer wallet
  await prisma.wallet.update({
    where: {
      userId: userId,
    },
    data: {
      depositWallet: depositWalletValue,
      icoWallet: icoWallet,
    },
  });
  console.log(data);

  data.userId = userId;
  const result = await prisma.buyCoinHistory.create({
    data,
  });

  return result;
};

const getAllFromDB = async (): Promise<BuyCoinHistory[]> => {
  const result = await prisma.buyCoinHistory.findMany();

  return result;
};

// return result;
const updateById = async (
  id: string,
  payload: Partial<BuyCoinHistory>,
): Promise<BuyCoinHistory> => {
  console.log(payload);

  const result = await prisma.buyCoinHistory.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

export const Services = {
  create,
  getAllFromDB,
  updateById,
};
