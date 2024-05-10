import { User } from '@prisma/client';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';

const getAllFromDB = async (
  filters: any,
  options: IPaginationOptions,
): Promise<User[]> => {
  const { limit, page, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;
  console.log('searchTerm', searchTerm);

  const result = await prisma.user.findMany({});

  return result;
};

const updateRoomById = async (
  id: string,
  payload: Partial<User>,
): Promise<User> => {
  const result = await prisma.user.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

export const Services = {
  getAllFromDB,
  updateRoomById,
};
