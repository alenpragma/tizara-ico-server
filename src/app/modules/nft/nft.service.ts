import { Nfts } from '@prisma/client';
import prisma from '../../../shared/prisma';

const create = async (data: Nfts): Promise<Nfts> => {
  const result = await prisma.nfts.create({
    data,
  });
  return result;
};

const getAllFromDB = async (): Promise<Nfts[]> => {
  const result = await prisma.nfts.findMany({
    orderBy: {
      createdAt: 'desc',
    },
  });

  return result;
};

const getDataById = async (id: string): Promise<Nfts | null> => {
  return await prisma.nfts.findUnique({
    where: { id },
  });
};

const getAllActiveFromDB = async (): Promise<Nfts[]> => {
  const result = await prisma.nfts.findMany({
    where: {
      status: 'ACTIVE',
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return result;
};

const updateById = async (
  id: string,
  payload: Partial<Nfts>,
): Promise<Nfts> => {
  const result = await prisma.nfts.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

export const Services = {
  create,
  getAllActiveFromDB,
  getAllFromDB,
  updateById,
  getDataById,
};
