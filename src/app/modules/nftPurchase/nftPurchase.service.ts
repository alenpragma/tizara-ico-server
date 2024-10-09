import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { distributedNFTLevelBonus } from './nftPurchase.utils';

type WalletData = {
  nftId: string;
  walletName: 'dome' | 'wagon' | 'hotelAndResort' | 'land';
  // name: string;
  // title: string;
  // quantity: number;
  // price: number;
  // dailyRoi: number;
  // duration: number;
  // userId: string;
  // totalRoi: number;
  // monthlyRoi: number;
};

type NftPurchesHistory = {
  // Define the structure of your NftPurchesHistory here
};

const create = async (
  payload: WalletData,
  user: JwtPayload | null,
): Promise<NftPurchesHistory> => {
  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User data not found');
  }

  return prisma.$transaction(async transactionClient => {
    // Fetch necessary data in parallel
    const [findUser, nft, nftBonusLevelSettings, findNftWallet, wallet] =
      await Promise.all([
        transactionClient.user.findUnique({ where: { id: user.id } }),
        transactionClient.nfts.findUnique({ where: { id: payload.nftId } }),
        transactionClient.nftBonusLevel.findFirst(),
        transactionClient.nftWallet.findUnique({ where: { userId: user.id } }),
        transactionClient.wallet.findUnique({ where: { userId: user.id } }),
      ]);

    // Validate that the user exists

    if (!findUser) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'User not found');
    }

    // Validate that the NFT bonus level settings exist
    if (!nftBonusLevelSettings) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'NFT level Bonus  not found');
    }

    // Validate that the wallet exists
    if (!wallet) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Wallet not found');
    }

    // Validate that the NFT exists
    if (!nft) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'NFT is not available');
    }

    if (nft?.quantity == 0 || nft?.quantity <= 0) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'NFT is not available');
    }

    // Validate the NFT price is not higher than the user's deposit wallet balance
    if (nft.price > wallet.depositWallet) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Insufficient deposit balance',
      );
    }

    // Validate the deposit wallet has sufficient balance for the transaction
    if (wallet.depositWallet < nft.price) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Insufficient deposit balance',
      );
    }

    // Ensure NFT wallet exists or create it
    if (!findNftWallet) {
      await transactionClient.nftWallet.create({ data: { userId: user.id } });
    }

    // Prepare data for updating the NFT wallet based on the walletName
    // const walletFields: Record<string, { quantity: number; price: number }> = {
    //   dome: { quantity: data.quantity, price: nft.price },
    //   wagon: { quantity: data.quantity, price: nft.price },
    //   hotelAndResort: { quantity: data.quantity, price: nft.price },
    //   land: { quantity: data.quantity, price: nft.price },
    // };
    const walletFields: Record<string, { quantity: number; price: number }> = {
      dome: { quantity: 1, price: nft.price },
      wagon: { quantity: 1, price: nft.price },
      hotelAndResort: { quantity: 1, price: nft.price },
      land: { quantity: 1, price: nft.price },
    };

    const updateNFtWalletData: Record<string, any> = {};

    if (walletFields[payload.walletName]) {
      updateNFtWalletData[payload.walletName] = {
        increment: walletFields[payload.walletName].quantity,
      };
      updateNFtWalletData[`${payload.walletName}Price`] = {
        increment: walletFields[payload.walletName].price,
      };
    }

    // console.log(updateNFtWalletData, 'updateNFtWalletData');

    // Update the NFT wallet
    await transactionClient.nftWallet.update({
      where: { userId: user.id },
      data: updateNFtWalletData,
    });

    // Reduce the users deposit wallet balance
    await transactionClient.wallet.update({
      where: { userId: user.id },
      data: {
        depositWallet: {
          decrement: nft.price,
        },
      },
    });

    // decrement nft quantity
    await transactionClient.nfts.update({
      where: { id: nft.id },
      data: {
        quantity: {
          decrement: 1,
        },
      },
    });

    if (findUser.referralCode && findUser.referralCode != 'admin$') {
      await distributedNFTLevelBonus(
        transactionClient,
        findUser,
        nftBonusLevelSettings,
        nft,
      );
    }
    const totalRoi = (nft.price / 100) * nft.dailyRoi;
    const monthlyRoi = Number((totalRoi / nft.duration).toFixed(2));

    const data: any = {
      name: nft.name,
      title: nft.title,
      quantity: 1,
      price: nft.price,
      dailyRoi: nft.dailyRoi,
      duration: nft.duration,
      userId: user.id,
      monthlyRoi,
      totalRoi,
      nftId: payload.nftId,
      lastDistributionDate: new Date(),
    };

    // Create purchase history entry, excluding walletName
    // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
    const { walletName, ...purchaseData } = data;

    const nftPurches = await transactionClient.nftPurchesHistory.create({
      data: purchaseData,
    });

    return nftPurches;
  });
};

// const getAllFromDB = async (): Promise<NftPurchesHistory[]> => {
//   const result = await prisma.nftPurchesHistory.findMany({});
//   return result;
// };

const getAllFromDB = async (
  user: JwtPayload | null,
  options: IPaginationOptions,
): Promise<IGenericResponse<NftPurchesHistory[]>> => {
  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'user not found');
  }

  const userId = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
  });
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.nftPurchesHistory.findMany({
    where: {
      userId: userId?.id,
    },
    skip,
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
  });
  const total = await prisma.nftPurchesHistory.count({
    where: {
      userId: userId?.id,
    },
  });

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

const getAllFromDBForAdmin = async (
  options: IPaginationOptions,
): Promise<IGenericResponse<NftPurchesHistory[]>> => {
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.nftPurchesHistory.findMany({
    include: {
      user: {
        select: {
          name: true,
          email: true,
        },
      },
    },
    skip,
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
  });
  const total = await prisma.nftPurchesHistory.count({});

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

export const Services = {
  create,
  getAllFromDB,
  getAllFromDBForAdmin,
};
