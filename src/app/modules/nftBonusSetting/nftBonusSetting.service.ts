import { NftBonusLevel } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const create = async (data: NftBonusLevel): Promise<NftBonusLevel> => {
  const rcmData = await prisma.nftBonusLevel.findFirst();
  if (rcmData) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'NFT Bonus Settings already exist',
    );
  }
  const result = await prisma.nftBonusLevel.create({
    data,
  });
  return result;
};

const getAllFromDB = async (): Promise<NftBonusLevel[]> => {
  const result = await prisma.nftBonusLevel.findMany({});
  return result;
};

const updateRoomById = async (
  id: string,
  payload: Partial<NftBonusLevel>,
): Promise<NftBonusLevel> => {
  console.log(payload);

  const result = await prisma.nftBonusLevel.update({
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
