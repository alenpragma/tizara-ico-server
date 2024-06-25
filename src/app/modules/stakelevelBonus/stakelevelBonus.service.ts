import { StakeBonusLevel } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

/**
 * Create a new StakeBonusLevel record in the database.
 *
 * @param data - The data to be used for creating the StakeBonusLevel record.
 * @returns A promise that resolves to the created StakeBonusLevel record.
 *
 * METHOD POST
 * API URL: ../api/v1/stack-level-bonus/
 */

const create = async (data: StakeBonusLevel): Promise<StakeBonusLevel> => {
  console.log(data);
  const isExist = await prisma.stakeBonusLevel.findFirst();
  if (isExist) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'level bonus data already exist',
    );
  }

  const result = await prisma.stakeBonusLevel.create({
    data,
  });
  return result;
};

/**
 * Create a new StakeBonusLevel record in the database.
 *
 * @param data - The data to be used for creating the StakeBonusLevel record.
 * @returns A promise that resolves to the created StakeBonusLevel record.
 *
 * METHOD GET
 * API URL: ../api/v1/stack-level-bonus/
 */

const getAllFromDB = async (): Promise<StakeBonusLevel | null> => {
  const result = await prisma.stakeBonusLevel.findFirst();

  return result;
};

// return result;
const updateById = async (
  id: string,
  payload: Partial<StakeBonusLevel>,
): Promise<StakeBonusLevel> => {
  // console.log(payload);

  const result = await prisma.stakeBonusLevel.update({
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
