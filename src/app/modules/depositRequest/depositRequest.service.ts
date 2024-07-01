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
  data.userId = user.id;

  const depositMethod = await prisma.depositMethod.findUnique({
    where: {
      id: data.depositMethodId,
    },
  });

  if (Number(data?.amount) > Number(depositMethod?.maximum)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Amount is too high');
  }
  if (Number(data?.amount) < Number(depositMethod?.minimum)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Amount is too Low');
  }
  const result = await prisma.depositRequest.create({
    data: data,
  });

  return result;
};

const getAllDataFromDB = async (id: string): Promise<DepositRequest[]> => {
  const result = await prisma.depositRequest.findMany({
    where: {
      userId: id,
    },
    include: {
      depositMethod: {
        select: {
          paymentMethod: true,
          network: true,
          walletNo: true,
        },
      },
      user: {
        select: {
          email: true,
          name: true,
        },
      },
    },
  });

  // console.log(result);

  return result;
};

const updateOneInDB = async (
  id: string,
  payload: Partial<DepositRequest>,
): Promise<DepositRequest> => {
  console.log(id, payload);

  if (payload.status === 'PENDING') {
    throw new ApiError(
      httpStatus.NOT_ACCEPTABLE,
      'Already Pending Deposit Request',
    );
  }

  const updateDepositRequest = await prisma.depositRequest.update({
    where: {
      id,
    },
    data: {
      status: payload.status,
    },
  });

  if (updateDepositRequest && payload.status == 'APPROVE') {
    const newAmount = parseFloat(updateDepositRequest.amount).toFixed(2);
    const formattedAmount = parseFloat(newAmount);
    const userWallet = await prisma.wallet.findFirst({
      where: {
        userId: updateDepositRequest.userId,
      },
    });
    if (userWallet) {
      await prisma.wallet.update({
        where: {
          id: userWallet.id,
        },
        data: {
          depositWallet: {
            increment: formattedAmount,
          },
        },
      });
    }
  }
  return updateDepositRequest;
};

const getAllDataFromDBAdmin = async (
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
    include: {
      depositMethod: {
        select: {
          paymentMethod: true,
          network: true,
          walletNo: true,
        },
      },
      user: {
        select: {
          email: true,
          name: true,
        },
      },
    },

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

export const Services = {
  create,
  getAllDataFromDB,
  updateOneInDB,
  getAllDataFromDBAdmin,
};
