/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable no-unused-vars */
import { User } from '@prisma/client';
import bcrypt, { compare, hash } from 'bcryptjs';
import validator from 'validator';

import httpStatus from 'http-status';
import { JwtPayload, Secret } from 'jsonwebtoken';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';
import { jwtHelpers } from '../../../helpers/jwtHelpers';
import prisma from '../../../shared/prisma';
import { ILoginUser } from './auth.interface';
import {
  createToken,
  generateUniqueCode,
  updateReferrerWalletAndCount,
} from './auth.utils';
import { sendEmail } from './sendResetMail';

type RT = {
  // user: User;
  token: string;
};

const create = async (data: User): Promise<RT> => {
  // console.log('hello world 1');

  const existingUser = await prisma.user.findFirst({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already taken');
  }

  const userReffer = await prisma.user.findFirst({
    where: { myReferralCode: data.referralCode },
  });

  if (data.referralCode && !userReffer) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Refer Code');
  }

  // Encrypt the password
  const salt = bcrypt.genSaltSync(10);
  data.password = bcrypt.hashSync(data.password, salt);

  // Generate unique referral code
  data.myReferralCode = await generateUniqueReferralCode();

  // Fetch RCM bonus settings
  const rcm = await prisma.rcmSetting.findFirst({
    select: { freeSignUpBonus: true },
  });

  if (!rcm) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Something went wrong with RCM settings',
    );
  }
  if (!data.referralCode) {
    data.referralCode = 'admin$';
  }

  // 1. create user
  // 2. create wallet
  // 4  reffer count
  // 3  add bonus on tizara wallet
  // 5 save history
  // 6 create token and send to user

  // Create user and wallet
  const user = await prisma.$transaction(async prisma => {
    // 1. create wallet
    const createdUser = await prisma.user.create({ data });

    // 2. create wallet
    await prisma.wallet.create({
      data: {
        nativeWallet: rcm.freeSignUpBonus,
        depositWallet: 0,
        icoWallet: 0,
        stakeWallet: 0,
        userId: createdUser.id,
      },
    });

    return createdUser;
  });

  // 4 5 Update referrer wallet and referral count if applicable

  if (userReffer) {
    await updateReferrerWalletAndCount(user, userReffer);
  }

  // Record sign up bonus history
  await prisma.transactionHistory.create({
    data: {
      amount: rcm.freeSignUpBonus,
      bonusFrom: 'free signup',
      charge: 0,
      userId: user.id,
    },
  });

  // Issue token to user
  const payloadData = {
    id: user.id,
    email: user.email,
    role: user.role,
  };

  const token = createToken(payloadData, config.secret as string, '365d');
  console.log('hello world 2');

  return { token };
};

const generateUniqueReferralCode = async (): Promise<string> => {
  let newCode: string;
  let existingCode: User | null;

  do {
    newCode = generateUniqueCode();
    existingCode = await prisma.user.findUnique({
      where: { myReferralCode: newCode },
    });
  } while (existingCode);

  return newCode;
};
// register end

const userLogin = async (data: ILoginUser) => {
  //   * Find user with email
  const findUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });
  if (!findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found');
  }

  if (findUser.role !== 'USER') {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Access denied: admin does not have permision',
    );
  }

  if (findUser) {
    if (!bcrypt.compareSync(data.password, findUser.password)) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Credentials');
    }

    // * Issue token to user
    const payloadData = {
      id: findUser.id,
      email: findUser.email,
      role: findUser.role,
    };

    const token = createToken(
      payloadData,
      config.secret as string,
      config.secret_expires_in as string,
    );

    return {
      token,
    };
  }
};

const AdminUserLogin = async (data: ILoginUser) => {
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

  if (findUser.role !== 'ADMIN') {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Access denied: User does not have permision',
    );
  }

  if (findUser) {
    if (!bcrypt.compareSync(data.password, findUser.password)) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Credentials');
    }

    // * Issue token to user
    const payloadData = {
      id: findUser.id,
      email: findUser.email,
      role: findUser.role,
    };

    const token = createToken(
      payloadData,
      config.secret as string,
      config.secret_expires_in as string,
    );

    return {
      token,
    };
  }
};

const changePassword = async (
  userData: JwtPayload,
  payload: { oldPassword: string; newPassword: string },
) => {
  // Ensure userId is defined
  if (!userData.id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'token is required.');
  }

  // Checking if the user exists
  const user = await prisma.user.findFirst({
    where: { id: userData.id },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'This user is not found!');
  }

  // Validate the old password
  const isPasswordValid = await compare(payload.oldPassword, user.password);
  if (!isPasswordValid) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'Old password is incorrect!');
  }

  // Hash the new password
  const newHashedPassword = await hash(
    payload.newPassword,
    Number(config.bycrypt_salt_rounds),
  );
  const data = {
    password: newHashedPassword,
  };

  console.log(data);

  await prisma.user.update({
    where: { id: userData.id },
    data,
  });

  return null;
};

const forgetPassword = async (userEmail: { email: string }) => {
  // Validate email format

  console.log(userEmail.email);
  if (!validator.isEmail(userEmail.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid email format');
  }

  // Checking if the user exists
  const user = await prisma.user.findFirst({
    where: {
      email: userEmail.email,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'This user is not found!');
  }

  const jwtPayload = {
    id: user.id,
    role: user.role,
    email: user.email,
  };

  const passResetToken = await jwtHelpers.createResetToken(
    jwtPayload,
    config.secret as string,
    '3m',
  );
  const resetLink: string = `${config.resetlink}?token=${passResetToken}`;
  await sendEmail(
    userEmail.email,
    `
        <div>
          <p>Hi, ${user.name}</p>
          <p>Your password reset link: <a href="${resetLink}">Click Here</a></p>
          <p>Thank you</p>
          <p>Tizara coin</p>
        </div> 
      `,
  );
  return {
    message: 'Check your email!',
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

const resetPassword = async (
  payload: { email: string; newPassword: string },
  token: string,
) => {
  console.log(token, 'token');
  console.log(payload.email, 'token');
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const isVarified = await jwtHelpers.verifyToken(
    token,
    config.secret as Secret,
  );

  const { newPassword } = payload;
  const user = await prisma.user.findFirst({
    where: {
      email: isVarified.email,
    },
  });

  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User not found!');
  }

  console.log(isVarified, 'uertoken');

  const password = await bcrypt.hash(
    newPassword,
    Number(config.bycrypt_salt_rounds),
  );
  console.log(password);

  await prisma.user.update({
    where: {
      email: isVarified.email,
    },
    data: {
      password,
    },
  });
};

export const Services = {
  create,
  userLogin,
  AdminUserLogin,
  changePassword,
  forgetPassword,
  resetPassword,

  getDataById,
  updateDataById,
  deleteDataById,
};
