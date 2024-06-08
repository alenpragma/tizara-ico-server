import { DepositMethod, Prisma } from '@prisma/client';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { depositMethodSearchableFields } from './depositMethod.constants';
import { IDepositMethodFilterRequest } from './depositMethod.interface';

const create = async (data: DepositMethod): Promise<DepositMethod> => {
  const result = await prisma.depositMethod.create({
    data,
  });
  return result;
};

const getAllFromDB = async (
  filters: IDepositMethodFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<DepositMethod[]>> => {
  const { limit, page, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;
  console.log('searchTerm', searchTerm);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: depositMethodSearchableFields.map(field => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }
  // filter data
  if (Object.keys(filterData).length > 0) {
    andCondations.push({
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditions: Prisma.DepositMethodWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.depositMethod.findMany({
    where: whereConditions,
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : {
            createdAt: 'desc',
          },
  });
  const total = await prisma.depositMethod.count();

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

const updateRoomById = async (
  id: string,
  payload: Partial<DepositMethod>,
): Promise<DepositMethod> => {
  const result = await prisma.depositMethod.update({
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
