import {
  convartAndExchangeSettings,
  ExchangeHistory,
  Prisma,
} from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { exchangeSearchableFields } from './exchangeConvartSetting.constants';
import { IExchagneFilterRequest } from './exchangeConvartSetting.interface';

const create = async (
  data: convartAndExchangeSettings,
): Promise<convartAndExchangeSettings> => {
  const isExist = await prisma.convartAndExchangeSettings.findFirst();
  if (isExist) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Exchange data already exist');
  }

  const result = await prisma.convartAndExchangeSettings.create({
    data,
  });

  return result;
};

const getAllFromDB = async (): Promise<convartAndExchangeSettings[]> => {
  const result = await prisma.convartAndExchangeSettings.findMany({});

  return result;
};

const updateRoomById = async (
  id: string,
  payload: Partial<convartAndExchangeSettings>,
): Promise<convartAndExchangeSettings> => {
  const result = await prisma.convartAndExchangeSettings.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

const getAllHistoryFromDB = async (
  filters: IExchagneFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<ExchangeHistory[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  // console.log(filterData, 'filterData');

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: exchangeSearchableFields.map(field => ({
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
  const whereConditions: Prisma.ExchangeHistoryWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.exchangeHistory.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          name: true,
          email: true,
          phone: true,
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

  const total = await prisma.exchangeHistory.count({
    where: {
      AND: [...(andCondations.length > 0 ? [{ AND: andCondations }] : [])],
    },
  });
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

const getAllAdminTransferHistoryFromDB = async (
  filters: IExchagneFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<ExchangeHistory[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);
  // console.log(filterData, 'filterData');

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: exchangeSearchableFields.map(field => ({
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
  const whereConditions: Prisma.ExchangeHistoryWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.exchangeHistory.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          name: true,
          email: true,
          phone: true,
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

  const total = await prisma.exchangeHistory.count({
    where: {
      AND: [...(andCondations.length > 0 ? [{ AND: andCondations }] : [])],
    },
  });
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

const getAllConvartHistoryFromDB = async (
  filters: IExchagneFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<ExchangeHistory[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: exchangeSearchableFields.map(field => ({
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
  const whereConditions: Prisma.ConvartHistoryWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.convartHistory.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          name: true,
          email: true,
          phone: true,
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

  const total = await prisma.convartHistory.count({
    where: {
      AND: [...(andCondations.length > 0 ? [{ AND: andCondations }] : [])],
    },
  });
  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

const getAllAdminConvartHistoryFromDB = async (
  filters: IExchagneFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<ExchangeHistory[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: exchangeSearchableFields.map(field => ({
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
  const whereConditions: Prisma.ConvartHistoryWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.convartHistory.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          name: true,
          email: true,
          phone: true,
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

  const total = await prisma.convartHistory.count({
    where: {
      AND: [...(andCondations.length > 0 ? [{ AND: andCondations }] : [])],
    },
  });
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
  getAllFromDB,
  updateRoomById,

  //  exchagne history
  getAllHistoryFromDB,
  getAllAdminTransferHistoryFromDB,

  getAllConvartHistoryFromDB,
  getAllAdminConvartHistoryFromDB,
};
