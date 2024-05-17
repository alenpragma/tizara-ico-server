import { BuyToken } from '@prisma/client';
import prisma from '../../../shared/prisma';

const create = async (data: BuyToken): Promise<BuyToken> => {
  console.log(data);

  const result = await prisma.buyToken.create({
    data,
  });
  return result;
};

const getAllFromDB = async (): Promise<BuyToken[]> => {
  const result = await prisma.buyToken.findMany();

  return result;
};

// return result;
const updateById = async (
  id: string,
  payload: Partial<BuyToken>,
): Promise<BuyToken> => {
  console.log(payload);

  const result = await prisma.buyToken.update({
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
