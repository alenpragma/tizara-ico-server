import { NftPurchesHistory } from '@prisma/client';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const create = async (
  data: NftPurchesHistory,
  user: JwtPayload | null,
): Promise<NftPurchesHistory> => {
  if (!user) throw new ApiError(httpStatus.BAD_REQUEST, 'user not found');
  data.userId = user.id;

  console.log(data);

  const nftWallet = await prisma.nftWallet.findUnique({
    where: {
      id: user.id,
    },
  });

  console.log(nftWallet);

  const createNftWallet = await prisma.nftWallet.create({ userId: user.id });
  console.log(createNftWallet, 'done');

  return;

  const nftLevelSettings = await prisma.nftBonusLevel.findFirst();
  if (nftLevelSettings) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'NFT Bonus setting not found');
  }

  const result = await prisma.nftPurchesHistory.create({
    data,
  });

  return result;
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
