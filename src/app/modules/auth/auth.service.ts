/* eslint-disable no-unused-vars */
import { User } from '@prisma/client';
import bcrypt from 'bcryptjs';

import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';
import { ILoginUser } from './auth.interface';
import { createToken, generateUniqueCode } from './auth.utils';

type RT = {
  // user: User;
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

  //
  const userReffer = await prisma.user.findFirst({
    where: {
      myReferralCode: data.referralCode,
    },
  });
  // console.log(userReffer, 'sponsor');

  if (data.referralCode && !userReffer) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Refer Code');
  }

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

  // find rcm bonous
  const rcm = await prisma.rcmSetting.findFirst({
    select: {
      freeSignUpBonus: true,
    },
  });
  if (!rcm) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Something wrong');
  }
  // validation check end

  // create start

  const user = await prisma.user.create({
    data: {
      ...data,
    },
  });
  const wallet = await prisma.wallet.create({
    data: {
      nativeWallet: rcm?.freeSignUpBonus,
      depositWallet: 0,
      icoWallet: 0,
      stakeWallet: 0,
      userId: user.id,
    },
  });

  if (userReffer) {
    const wallets = await prisma.wallet.findFirst({
      where: {
        userId: userReffer.id,
      },
    });
    if (wallets) {
      await prisma.wallet.update({
        where: {
          id: wallets.id,
        },
        data: {
          nativeWallet: {
            increment: rcm.freeSignUpBonus,
          },
        },
      });
    }
  }

  if (userReffer?.id) {
    await prisma.user.update({
      where: {
        id: userReffer.id,
      },
      data: {
        referralCount: {
          increment: 1,
        },
      },
    });
  }

  // reffer bonuse history
  if (userReffer) {
    const aa = await prisma.transactionHistory.create({
      data: {
        amount: rcm.freeSignUpBonus,
        bonusFrom: user.email,
        charge: 0,
        userId: userReffer.id,
      },
    });
  }

  // sign up free bonus
  await prisma.transactionHistory.create({
    data: {
      amount: rcm.freeSignUpBonus,
      bonusFrom: 'free signup',
      charge: 0,
      userId: user.id,
    },
  });

  // * Issue token to user
  const payloadData = {
    id: user.id,
    email: user.email,
    role: user.role,
  };
  const token = createToken(payloadData);

  return { token };
};
// register end

const userLogin = async (data: ILoginUser) => {
  // console.log(data);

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
    // * Issue token to user
    const payloadData = {
      id: findUser.id,
      email: findUser.email,
      role: findUser.role,
    };
    // console.log(payloadData);

    const token = createToken(payloadData);

    return {
      token,
    };
  }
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

  getDataById,
  updateDataById,
  deleteDataById,
};
