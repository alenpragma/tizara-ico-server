import { Prisma, User } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { userSearchableFields } from './users.constants';
import { IUsersFilterRequest } from './users.interface';

const getAllFromDB = async (
  filters: IUsersFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<User[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: userSearchableFields.map(field => ({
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
      AND: Object.keys(filterData).map(key => {
        const value = (filterData as any)[key];
        return {
          [key]: {
            equals: value === 'true' ? true : value === 'false' ? false : value,
          },
        };
      }),
    });
  }
  const whereConditions: Prisma.UserWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.user.findMany({
    where: whereConditions,
    include: {
      wallet: true,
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

  // const total = await prisma.user.count();
  const total = await prisma.user.count({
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

const getAllActiveUsersFromDB = async (
  filters: IUsersFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<User[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: userSearchableFields.map(field => ({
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
      AND: Object.keys(filterData).map(key => {
        const value = (filterData as any)[key];
        return {
          [key]: {
            equals: value === 'true' ? true : value === 'false' ? false : value,
          },
        };
      }),
    });
  }
  const whereConditions: Prisma.UserWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.user.findMany({
    where: whereConditions,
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

  const total = await prisma.user.count({
    where: {
      isActive: true,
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

const getAllInActiveUsersFromDB = async (
  filters: IUsersFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<User[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: userSearchableFields.map(field => ({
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
      AND: Object.keys(filterData).map(key => {
        const value = (filterData as any)[key];
        return {
          [key]: {
            equals: value === 'true' ? true : value === 'false' ? false : value,
          },
        };
      }),
    });
  }
  const whereConditions: Prisma.UserWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.user.findMany({
    where: whereConditions,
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

  const total = await prisma.user.count({
    where: {
      isActive: false,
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

const getAllRCMUsersFromDB = async (
  filters: IUsersFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<User[]>> => {
  // eslint-disable-next-line @typescript-eslint/no-unused-vars, no-unused-vars
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: userSearchableFields.map(field => ({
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
      AND: Object.keys(filterData).map(key => {
        const value = (filterData as any)[key];
        return {
          [key]: {
            equals: value === 'true' ? true : value === 'false' ? false : value,
          },
        };
      }),
    });
  }
  const whereConditions: Prisma.UserWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.user.findMany({
    where: whereConditions,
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

  const total = await prisma.user.count({
    where: {
      isRcm: true,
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

const getAllKycUsersFromDB = async (
  filters: IUsersFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<any[]>> => {
  const { searchTerm, ...filterData } = filters;
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: userSearchableFields.map(field => ({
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
      AND: Object.keys(filterData).map(key => {
        const value = (filterData as any)[key];
        return {
          [key]: {
            equals: value === 'true' ? true : value === 'false' ? false : value,
          },
        };
      }),
    });
  }
  const whereConditions: Prisma.UserWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.user.findMany({
    where: whereConditions,
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      referralCode: true,
      isActive: true,
      isRcm: true,
      isVerified: true,
      status: true,
      role: true,
      myReferralCode: true,
      referralCount: true,
      profileImage: true,
      nidPassFront: true,
      nidPassback: true,
      message: true,
      identificationNo: true,
      isProfileVerifyed: true,
      isPhoneVerifyed: true,
      isFronNidPassVerifyed: true,
      isBackNidPassVerifyed: true,
      isKycVerifyed: true,
      createdAt: true,
      kycStatus: true,
    },
    skip,
    take: limit,
    orderBy: [
      {
        kycStatus: 'asc',
      },
      {
        createdAt: 'asc',
      },
    ],
  });

  const total = await prisma.user.count({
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

// kyc update

const updateDataById = async (
  id: string,
  payload: Partial<User>,
): Promise<User> => {
  if (payload?.isSpecialRcm == true) {
    payload.specialRcmAt = new Date();
  }

  const existingUser = await prisma.user.findFirst({
    where: { email: payload?.email },
  });

  if (existingUser && existingUser.email == payload.email) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Already have an account using this Email',
    );
  }
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'id is required');
  }

  if (payload?.kycStatus == 'APPROVE') {
    const userLogs = await prisma.userStakeLogs.findFirst({
      where: {
        userId: id,
      },
    });

    if (!userLogs) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'User Stake Logs not found');
    }

    const totalBuyToken = await prisma.buyCoinHistory.aggregate({
      where: {
        userId: id,
      },
      _sum: {
        coinAmount: true,
      },
    });
    const totalTokensBought = totalBuyToken._sum.coinAmount ?? 0;
    if (totalTokensBought < 3000) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Total tokens bought: ${totalTokensBought}. Minimum 3000 required`,
      );
    }
    const userPayments = await prisma.payment.findMany({
      where: {
        userId: id,
        status: 'APPROVE',
      },
      select: {
        priceAmount: true,
      },
    });


    const userPayments2 = await prisma.depositRequest.findMany({
      where: {
        userId: id,
        isAdminUpdate: true,
      },
      select: {
        amount: true,
      },
    });

    const totalApprovedPaymentFromDepositRequests = userPayments2
      .map(payment => parseFloat(payment.amount ?? '0'))
      .reduce((sum, amount) => sum + amount, 0);

    const totalApprovedPayment = userPayments
      .map(payment => parseFloat(payment.priceAmount ?? '0'))
      .reduce((sum, amount) => sum + amount, 0);

    const totalApprovedPayments = totalApprovedPayment + totalApprovedPaymentFromDepositRequests;

    console.log(totalApprovedPayments);

    if (totalApprovedPayments < 50) {
      throw new ApiError(
        httpStatus.BAD_REQUEST,
        `Total Deposit ${totalApprovedPayment}. Minimum 50 required`,
      );
    }
  }
  if (payload.isSpecialRcm == true) {
    await prisma.wallet.update({
      where: {
        userId: id,
      },
      data: {
        rcmWallet: {
          increment: Number((payload as any).rcmWallet),
        },
      },
    });
    delete (payload as any).rcmWallet;
  }

  const result = await prisma.user.update({
    where: {
      id,
    },
    data: payload,
  });

  return result;
};

const chackKycRequired = async (id: string): Promise<any> => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'id is required');
  }

  const existingUser = await prisma.user.findFirst({
    where: { id: id },
  });

  const userLogs = await prisma.userStakeLogs.findFirst({
    where: {
      userId: id,
    },
  });

  // if (!userLogs) {
  //   throw new ApiError(httpStatus.BAD_REQUEST, 'User Stake Logs not found');
  // }

  const totalBuyToken = await prisma.buyCoinHistory.aggregate({
    where: {
      userId: id,
    },
    _sum: {
      coinAmount: true,
    },
  });
  const totalTokensBought = totalBuyToken._sum.coinAmount ?? 0;

  const userPayments = await prisma.payment.findMany({
    where: {
      userId: id,
      status: 'APPROVE',
    },
    select: {
      priceAmount: true,
    },
  });

  const userPayments2 = await prisma.depositRequest.findMany({
    where: {
      userId: id,
      isAdminUpdate: true,
    },
    select: {
      amount: true,
    },
  });

  const totalApprovedPaymentFromADMIN = userPayments2
    .map(payment => parseFloat(payment.amount ?? '0'))
    .reduce((sum, amount) => sum + amount, 0);


  const totalApprovedPayment = userPayments
    .map(payment => parseFloat(payment.priceAmount ?? '0'))
    .reduce((sum, amount) => sum + amount, 0);




  // if (totalApprovedPayment < 50) {
  //   throw new ApiError(
  //     httpStatus.BAD_REQUEST,
  //     `Total Deposit ${totalApprovedPayment}. Minimum 50 required`,
  //   );
  // }

  return {
    totalApprovedPayment: totalApprovedPayment + totalApprovedPaymentFromADMIN,
    totalTokensBought: totalTokensBought,
    userLogs: userLogs,
  };
};

export const Services = {
  getAllFromDB,
  getAllActiveUsersFromDB,
  getAllInActiveUsersFromDB,
  getAllRCMUsersFromDB,
  updateDataById,

  //
  getAllKycUsersFromDB,
  chackKycRequired,
};
