import { DepositRequest, Prisma } from '@prisma/client';
import httpStatus from 'http-status';
import { toFloat } from 'validator';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { AcademicSemesterSearchableField } from './depositRequest.constance';
import { IAcademicSemesterFilterRequest } from './depositRequest.interface';

const create = async (data: any, user: any): Promise<DepositRequest> => {
  data.userId = user.id;
  data.amount = data.amount.toString();
  console.log(data);

  const depositMethod = await prisma.depositMethod.findFirst({});

  if (!depositMethod) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Deposit method not found');
  }
  data.depositMethodId = depositMethod.id;

  if (data.amount >= 50) {
    data.status = 'APPROVE';
  }
  const findDeposit = await prisma.depositRequest.findFirst({
    where: {
      trxId: data.trxId,
    },
  });

  if (findDeposit) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Failed');
  }

  const result = await prisma.depositRequest.create({
    data: data,
  });

  if (data.amount >= 10) {
    const wallet = await prisma.wallet.findUnique({
      where: {
        userId: user.id,
      },
    });

    if (!wallet) {
      throw new ApiError(httpStatus.BAD_GATEWAY, `Wallet not found`);
    }
    const depositBalance = wallet.depositWallet + toFloat(data.amount);
    await prisma.wallet.update({
      where: {
        userId: user.id,
      },
      data: {
        depositWallet: depositBalance,
      },
    });
  }

  return result;
};

const getAllDataFromDB = async (id: string): Promise<DepositRequest[]> => {
  const result = await prisma.depositRequest.findMany({
    where: {
      userId: id,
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

  const findData = await prisma.depositRequest.findUnique({
    where: {
      id,
    },
  });
  if (findData?.status == 'APPROVE') {
    throw new ApiError(
      httpStatus.NOT_ACCEPTABLE,
      'Already APPROVE Deposit Request',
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

const updateToProcessOneInDB = async (
  id: string,
  payload: Partial<DepositRequest>,
): Promise<DepositRequest> => {
  console.log(id, payload);

  const findData = await prisma.depositRequest.findFirst({
    where: {
      id,
    },
  });

  if (!findData) {
    throw new ApiError(httpStatus.NOT_ACCEPTABLE, 'Not Found !');
  }
  if (findData.isAdminUpdate === false) {
    throw new ApiError(
      httpStatus.NOT_ACCEPTABLE,
      'Already Processing to Transfer',
    );
  }

  const updateDepositRequest = await prisma.depositRequest.update({
    where: {
      id,
    },
    data: {
      isAdminUpdate: payload.isAdminUpdate,
    },
  });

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
      // depositMethod: {
      //   select: {
      //     paymentMethod: true,
      //     network: true,
      //     walletNo: true,
      //   },
      // },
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

const userDepostiRequest = async (user: any): Promise<any> => {
  const findUser = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
  });

  if (!findUser) throw new ApiError(httpStatus.BAD_REQUEST, 'Inavlid user');

  try {
    const transactionsResponse = await fetch(
      `https://web3.blockmaster.info/api/get-transactions?address=${findUser.address}`,
    );

    if (transactionsResponse.status === 200) {
      const data = await transactionsResponse.json();
      if (data.status == 0) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Transaction Not Found!');
      }
      // start here
      const depositMethod = await prisma.depositMethod.findFirst({});

      if (!depositMethod) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'Deposit method not found');
      }

      const userAllDeposits = await prisma.depositRequest.findMany();

      // Filter unique transactions that match the profile's address and are not already in deposits
      const uniquData = data?.filter((trx: any) => {
        return (
          trx?.to === findUser?.address &&
          !userAllDeposits?.some((d: any) => d?.trxId === trx?.hash)
        );
      });
      if (uniquData.length === 0) {
        throw new ApiError(httpStatus.BAD_REQUEST, 'New Transaction Not Found');
      }

      const isExistHash = await prisma.depositRequest.findFirst({
        where: {
          trxId: uniquData[0]?.hash,
        },
      });
      if (isExistHash)
        throw new ApiError(httpStatus.BAD_REQUEST, 'Inavlid has');

      // console.log(userAllDeposits);

      const depositData = {
        // amount: uniquData[0]?.value,
        amount: 10,
        trxId: uniquData[0]?.hash,
        address: uniquData[0]?.to,
        depositMethodId: depositMethod.id,
        userId: findUser.id,
      };
      if (uniquData.amount >= 10) {
        data.status = 'APPROVE';
      }

      const result = await prisma.depositRequest.create({
        data: {
          amount: uniquData[0]?.value.toString(),
          trxId: uniquData[0]?.hash,
          address: uniquData[0]?.to,
          depositMethodId: depositMethod.id,
          userId: findUser.id,
        },
      });
      if (data.amount >= 10) {
        await prisma.wallet.update({
          where: {
            userId: user.id,
          },
          data: {
            depositWallet: {
              increment: depositData.amount,
            },
          },
        });
      }
      return result;

      // end
    } else {
      throw new ApiError(httpStatus.BAD_REQUEST, 'failed to fetch 201');
    }
  } catch (error: any) {
    console.log(error);

    if (error.statusCode == 400) {
      throw new ApiError(httpStatus.BAD_REQUEST, error.message);
    } else {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Somthing went wrong');
    }
  }
};

export const Services = {
  create,
  getAllDataFromDB,
  updateOneInDB,
  getAllDataFromDBAdmin,
  updateToProcessOneInDB,

  // v2
  userDepostiRequest,
};
