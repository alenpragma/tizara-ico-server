import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';
import { distributedNFTLevelBonus } from './nftPurchase.utils';

type WalletData = {
  id: string;
  name: string;
  title: string;
  walletName: 'dome' | 'wagon' | 'hotelAndResort' | 'land';
  quantity: number;
  price: number;
  dailyRoi: number;
  duration: number;
  userId: string;
};

type NftPurchesHistory = {
  // Define the structure of your NftPurchesHistory here
};

const create = async (
  data: WalletData,
  user: JwtPayload | null,
): Promise<NftPurchesHistory> => {
  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User data not found');
  }

  data.userId = user.id;

  return prisma.$transaction(async transactionClient => {
    // Fetch necessary data in parallel
    const [findUser, nft, nftBonusLevelSettings, findNftWallet, wallet] =
      await Promise.all([
        transactionClient.user.findUnique({ where: { id: user.id } }),
        transactionClient.nfts.findFirst({ where: { id: data.id } }),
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
      throw new ApiError(httpStatus.BAD_REQUEST, 'NFT Bonus not found');
    }

    // Validate that the wallet exists
    if (!wallet) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Wallet not found');
    }

    // Validate that the NFT exists
    if (!nft) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'NFT not found');
    }

    // Validate the NFT price is not higher than the user's deposit wallet balance
    if (nft.price > wallet.depositWallet) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        'Insufficient deposit balance',
      );
    }

    // Validate the deposit wallet has sufficient balance for the transaction
    if (wallet.depositWallet < data.price) {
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
    const walletFields: Record<string, { quantity: number; price: number }> = {
      dome: { quantity: data.quantity, price: data.price },
      wagon: { quantity: data.quantity, price: data.price },
      hotelAndResort: { quantity: data.quantity, price: data.price },
      land: { quantity: data.quantity, price: data.price },
    };

    const updateNFtWalletData: Record<string, any> = {};

    if (walletFields[data.walletName]) {
      updateNFtWalletData[data.walletName] = {
        increment: walletFields[data.walletName].quantity,
      };
      updateNFtWalletData[`${data.walletName}Price`] = {
        increment: walletFields[data.walletName].price,
      };
    }

    console.log(updateNFtWalletData, 'updateNFtWalletData');

    // Update the NFT wallet
    await transactionClient.nftWallet.update({
      where: { userId: user.id },
      data: updateNFtWalletData,
    });

    // Reduce the deposit wallet balance
    await transactionClient.wallet.update({
      where: { userId: user.id },
      data: {
        depositWallet: {
          decrement: nft.price,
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

    // Create purchase history entry, excluding walletName
    // eslint-disable-next-line no-unused-vars, @typescript-eslint/no-unused-vars
    const { walletName, id, ...purchaseData } = data;

    const nftPurches = await transactionClient.nftPurchesHistory.create({
      data: purchaseData,
    });

    return nftPurches;
  });
};
const getAllFromDB = async (): Promise<NftPurchesHistory[]> => {
  const result = await prisma.nftPurchesHistory.findMany({});
  return result;
};

const updateRoomById = async (
  id: string,
  payload: Partial<NftPurchesHistory>,
): Promise<NftPurchesHistory> => {
  const result = await prisma.nftPurchesHistory.update({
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
  updateRoomById,
};
