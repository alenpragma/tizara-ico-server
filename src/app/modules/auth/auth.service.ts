import { Prisma, User } from '@prisma/client';
import bcrypt from 'bcryptjs';

import jwt, { Secret } from 'jsonwebtoken';
import { paginationHelpers } from '../../../helpers/paginationHelper';

import httpStatus from 'http-status';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import {
  roomRelationalFields,
  roomRelationalFieldsMapper,
  roomSearchableFields,
} from './auth.constants';
import { ILoginUser, IRoomFilterRequest } from './auth.interface';
import { generateUniqueCode } from './auth.utils';

type RT = {
  user: User;
  token: string;
};

const create = async (data: User): Promise<RT> => {
  const findUser = await prisma.user.findFirst({
    where: {
      email: data.email,
    },
  });

  if (findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  // eslint-disable-next-line no-unused-vars

  // if (data.referralCode) {
  const userReffer = await prisma.user.findFirst({
    where: {
      myReferralCode: data.referralCode,
    },
  });

  if (data.referralCode && !userReffer) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Refer Code');
  }

  // if (!findReferCodeUser) {
  //   throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Refer Code');
  // }

  //   * Encrypt the password
  const salt = bcrypt.genSaltSync(10);
  data.password = bcrypt.hashSync(data.password, salt);

  // unique code genarate
  let newCode;
  let existingCode;
  do {
    newCode = generateUniqueCode();

    existingCode = await prisma.user.findUnique({
      where: {
        myReferralCode: newCode,
      },
    });
  } while (existingCode);

  data.myReferralCode = newCode;
  if (!data.referralCode) {
    data.referralCode = 'admin$';
  }

  const rcm = await prisma.rcmSetting.findFirst({
    select: {
      freeSignUpBonus: true,
    },
  });
  if (!rcm) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Rcm data not found');
  }

  // validation check end

  // create start
  // const signUpBonus = parseInt(rcm.freeSignUpBonus); // Parse string to integer
  if (userReffer) {
    await prisma.user.update({
      where: {
        id: userReffer!.id,
      },
      data: {
        nativeWallet: {
          increment: Number(rcm.freeSignUpBonus),
        },
        referralCount: {
          increment: 1,
        },
      },
    });
  }

  const user = await prisma.user.create({
    data: {
      ...data,
      nativeWallet: Number(rcm.freeSignUpBonus),
    },
  });

  // * Issue token to user
  const payloadData = {
    name: user.name,
    email: user.email,
    role: user.role,
  };
  const token = jwt.sign(payloadData, config.secret as Secret, {
    expiresIn: '365d',
  });

  return { token, user };
};
// register end

const userLogin = async (data: ILoginUser) => {
  console.log(data);

  //   * Find user with email
  const findUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });
  if (!findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found');
  }

  if (findUser) {
    if (!bcrypt.compareSync(data.password, findUser.password)) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Credentials');
    }

    // * Issue token to user
    const payloadData = {
      name: findUser.name,
      email: findUser.email,
      role: findUser.role,
    };
    const token = jwt.sign(payloadData, config.secret as Secret, {
      expiresIn: '365d',
    });

    return {
      token,
    };
  }
};

const getAllFromDB = async (
  filters: IRoomFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<User[]>> => {
  const { limit, page, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;

  const andConditions = [];

  if (searchTerm) {
    andConditions.push({
      OR: roomSearchableFields.map(field => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }

  if (Object.keys(filterData).length > 0) {
    andConditions.push({
      AND: Object.keys(filterData).map(key => {
        if (roomRelationalFields.includes(key)) {
          return {
            [roomRelationalFieldsMapper[key]]: {
              id: (filterData as any)[key],
            },
          };
        } else {
          return {
            [key]: {
              equals: (filterData as any)[key],
            },
          };
        }
      }),
    });
  }

  const whereConditions: Prisma.UserWhereInput =
    andConditions.length > 0 ? { AND: andConditions } : {};

  const result = await prisma.user.findMany({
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
  const total = await prisma.user.count({
    where: whereConditions,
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

const getDataById = async (id: string): Promise<User | null> => {
  const result = await prisma.user.findUnique({
    where: { id },
  });

  return result;
};

const updateDataById = async (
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

const deleteDataById = async (id: string): Promise<User> => {
  const result = await prisma.user.delete({
    where: {
      id,
    },
  });
  return result;
};

export const Services = {
  create,
  userLogin,
  getAllFromDB,
  getDataById,
  updateDataById,
  deleteDataById,
};
