import { DepositRequest, Prisma } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { AcademicSemesterSearchableField } from './depositRequest.constance';
import { IAcademicSemesterFilterRequest } from './depositRequest.interface';

const create = async (
  data: DepositRequest,
  user: any,
): Promise<DepositRequest> => {
  console.log(data, 'ddd');

  const findUser = prisma.user.findUnique({
    where: {
      id: user.id,
    },
  });

  if (!findUser) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Something wrong');
  }

  data.userId = user.id;

  const result = await prisma.depositRequest.create({
    data: data,
  });
  console.log(result);

  return result;
};

const getAllDataFromDB = async (
  filters: IAcademicSemesterFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<DepositRequest[]>> => {
  // console.log(filters, options);

  // paginations
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  // search data
  const { searchTerm, ...filterData } = filters;
  // console.log(filterData);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: AcademicSemesterSearchableField.map(field => ({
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
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  // console.log(andCondations);

  const whereCondations: Prisma.DepositRequestWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.depositRequest.findMany({
    where: whereCondations,
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? {
            [options.sortBy]: options.sortOrder,
          }
        : {
            createdAt: 'desc',
          },
  });

  const total = await prisma.depositRequest.count();
  // console.log(result);

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

// const getSeById = async (id: string): Promise<DepositRequest | null> => {
//   const result = await prisma.depositRequest.findUnique({
//     where: { id },
//   });
//   console.log(result);

//   return result;
// };

const updateOneInDB = async (
  id: string,
  payload: Partial<DepositRequest>,
): Promise<DepositRequest> => {
  const result = await prisma.depositRequest.update({
    where: {
      id,
    },
    data: payload,
  });

  return result;
};

export const Services = {
  create,
  getAllDataFromDB,
  updateOneInDB,
};
