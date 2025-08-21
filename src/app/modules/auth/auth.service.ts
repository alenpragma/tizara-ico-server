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
import { IRefreshTokenResponse } from './auth.controller';
import { ILoginUser, IloginUserResponse } from './auth.interface';
import {
  createToken,
  generateUniqueCode,
  generateUniqueNumber,
  updateReferrerWalletAndCount,
} from './auth.utils';
import { sendResetPassMail, sendTokenEmail } from './sendResetMail';

// type RT = {
//   // user: User;
//   token: string;
// };

const registerUser = async (data: User): Promise<any> => {
  // throw new ApiError(
  //   httpStatus.BAD_REQUEST,
  //   'Sign-ups are temporarily suspended until July 26th for feature upgrades. Thank you for your patience!',
  // );
  // return;

  // 1. check reffer code // error throw
  // 2  check email exist // error throw
  // 2   create user and wallet
  // 3. create token and send email

  if (!validator.isEmail(data?.email)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid email format');
  }
  const existingUser = await prisma.user.findFirst({
    where: { email: data?.email },
  });
  if (existingUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Already have an account');
  }

  const existingUserPhone = await prisma.user.findFirst({
    where: { phone: data?.phone },
  });

  if (existingUserPhone) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Phone number already in use');
  }

  if (data.role == 'ADMIN') {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Role is not valid');
  }

  let userReffer = null;
  if (data?.referralCode) {
    userReffer = await prisma.user.findUnique({
      where: { myReferralCode: data.referralCode },
    });
  }

  if (userReffer?.status == false) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Reffer user is not valid');
  }

  if (userReffer?.isVerified == false) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Reffer user is not Verified');
  }

  if (data.referralCode && !userReffer) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Refer Code');
  }

  //  1.has password,
  // 2,default sponsor code,
  // 3. my unique reffer code

  const salt = bcrypt.genSaltSync(Number(config.bycrypt_salt_rounds));
  data.password = bcrypt.hashSync(data.password, salt);
  // validation end
  data.isVerified = false;
  if (!data.referralCode) {
    data.referralCode = 'admin$';
  }
  data.myReferralCode = await generateUniqueReferralCode();

  // start
  try {
    const token = await prisma.$transaction(async transactionClient => {
      // 1. create wallet
      const user = await transactionClient.user.create({ data });

      // 2. create wallet
      await transactionClient.wallet.create({
        data: {
          nativeWallet: 0,
          depositWallet: 0,
          icoWallet: 0,
          stakeWallet: 0,
          userId: user.id,
        },
      });

      // Issue token to user
      const payloadData = {
        id: user.id,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
      };

      const token = createToken(payloadData, config.secret as string, '1d');

      return { token };
    });

    // const verifyCode = await generateUniqueNumber();
    // await sendTokenEmail(
    //   data.email,
    //   verifyCode,
    //   `<div>
    //     <p>Hi, ${data.name}</p>
    //     <p>Welcome to Tizara Ecosystem!</p>
    //     <p>Your verification code: ${verifyCode}</p>
    //   </div>`,
    // );

    return token;
  } catch (error) {
    console.error('Transaction failed:', error);
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'User creation failed',
    );
  }
};

// register complete

const resendOtp = async (user: JwtPayload | any): Promise<any> => {
  // if (user) {
  //   throw new ApiError(
  //     httpStatus.BAD_REQUEST,
  //     'This page is under maintenance',
  //   );
  // }

  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Requred data not found');
  }

  const existingUser = await prisma.user.findUnique({
    where: { email: user?.email },
  });
  if (!existingUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Somthing wrong');
  }

  const verifyCode = await generateUniqueNumber();

  await sendTokenEmail(
    existingUser.email,
    verifyCode,
    `<div>
      <p>Hi, ${existingUser.email} </p>
      <p>Welcome to Tizara Ecosystem!</p>
      <p>Your verification code: ${verifyCode}</p>
    </div>`,
  );
  return {
    message: 'Check your email!',
  };
};

//  verify token and distribute bonus
const verifyToken = async (
  data: { token: number },
  user: any,
): Promise<any> => {
  const findUser = await prisma.user.findUnique({
    where: { email: user?.email },
  });
  if (!findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'user not found');
  }

  if (findUser?.isVerified == true) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You are already verified');
  }

  const findTokenAndEmail = await prisma.isVerifideEmail.findFirst({
    where: { email: user?.email, status: false },
  });

  if (!findTokenAndEmail) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'token not found');
  }

  if (findTokenAndEmail?.status == true) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid token');
  }

  const tokenAgeInMinutes =
    (Date.now() - new Date(findTokenAndEmail.createdAt).getTime()) / 1000 / 60;

  if (tokenAgeInMinutes > 4) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Token has expired');
  }

  if (findTokenAndEmail?.email != user.email) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email or token is not valid');
  }

  if (Number(data?.token) != Number(findTokenAndEmail?.token)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Token is not valid');
  }

  const createdAtDate = new Date(findUser.createdAt);
  // Create a Date object for July 11, 2024
  // console.log(createdAtDate);

  const comparisonDate = new Date('2024-07-11T14:00:00'); // 2 PM in 24-hour format

  if (createdAtDate < comparisonDate) {
    // console.log('this user register before 7/11/2024');

    const verify = await prisma.user.update({
      where: {
        id: findUser.id,
      },
      data: {
        isVerified: true,
      },
    });

    await prisma.isVerifideEmail.update({
      where: {
        id: findTokenAndEmail.id,
      },
      data: {
        status: true,
      },
    });

    const payloadData = {
      id: findUser.id,
      email: findUser.email,
      role: findUser.role,
      isVerified: verify.isVerified,
    };

    const token = createToken(payloadData, config.secret as string, '1d');

    return {
      token,
      user: verify,
    };

    // retrun   from  here if create before 1/11/2024
  }

  let userReffer = null;
  if (findUser.referralCode && findUser.referralCode != 'admin$') {
    userReffer = await prisma.user.findUnique({
      where: { myReferralCode: findUser.referralCode },
    });
  }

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

  // 4  reffer count
  // 3  add bonus on tizara wallet
  // 5 save history
  // 6 create token and send to user

  try {
    const token = await prisma.$transaction(async transactionClient => {
      // 4 5 Update referrer wallet and referral count if applicable

      const verifiedUser = await transactionClient.user.update({
        where: {
          id: user.id,
        },
        data: {
          isVerified: true,
        },
      });

      await transactionClient.isVerifideEmail.update({
        where: {
          id: findTokenAndEmail.id,
        },
        data: {
          status: true,
        },
      });

      await transactionClient.wallet.update({
        where: {
          userId: user.id,
        },
        data: {
          newIcoWallet: rcm.freeSignUpBonus,
        },
      });

      if (userReffer) {
        await updateReferrerWalletAndCount(
          transactionClient,
          findUser,
          userReffer,
        );
      }

      // Record sign up bonus history
      await transactionClient.transactionHistory.create({
        data: {
          amount: rcm.freeSignUpBonus,
          bonusFrom: 'free signup',
          charge: 0,
          userId: user?.id,
        },
      });

      // Issue token to user
      const payloadData = {
        id: findUser.id,
        email: findUser.email,
        role: findUser.role,
        isVerified: verifiedUser.isVerified,
      };

      const token = createToken(payloadData, config.secret as string, '1d');

      return {
        token,
        user: verifiedUser,
      };
    });

    return token;
  } catch (error) {
    // console.error('Transaction failed:', error);
    throw new ApiError(
      httpStatus.INTERNAL_SERVER_ERROR,
      'User validations failed',
    );
  }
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

// login
const userLogin = async (data: ILoginUser): Promise<IloginUserResponse> => {
  //   * Find user with email
  const findUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (!findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found');
  }

  if (findUser.status === false) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You are Banned!');
  }

  if (findUser.role !== 'USER') {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Access denied: admin does not have permision',
    );
  }

  if (!bcrypt.compareSync(data.password, findUser.password)) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Credentials');
  }

  // * Issue token to user
  const payloadData = {
    id: findUser.id,
    email: findUser.email,
    role: findUser.role,
    isVerified: findUser.isVerified,
  };
  console.log(payloadData,
    config.secret as string,
    config.secret_expires_in as string,);

  const token = createToken(
    payloadData,
    config.secret as string,
    config.secret_expires_in as string,
  );

  const refreshToken = jwtHelpers.createToken(
    payloadData,
    config.refresh_secret as Secret,
    config.refresh_secret_expires_in as string,
  );

  if (findUser.isVerified == false) {
    const verifyCode = await generateUniqueNumber();

    await sendTokenEmail(
      findUser.email,
      verifyCode,
      `<div>
      <p>Hi, ${findUser.name}</p>
      <p>Welcome to Tizara Ecosystem!</p>
      <p>Your verification code: ${verifyCode}</p>
    </div>`,
    );
  }
  return {
    token,
    refreshToken,
    user: findUser,
  };

};

const refreshToken = async (token: string): Promise<IRefreshTokenResponse> => {
  // verify token
  let verifiedToken = null;
  try {
    verifiedToken = jwtHelpers.verifyToken(
      token,
      config.refresh_secret as Secret,
    );
  } catch (error) {
    throw new ApiError(httpStatus.UNAUTHORIZED, 'invalid refresh token');
  }

  const { id } = verifiedToken;

  // // user deleted fromd database then have refresh token
  // // checking deleted user
  const isUserExist = await prisma.user.findUnique({
    where: {
      id,
    },
  });
  if (!isUserExist) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User Does not exist');
  }

  // genatate new token

  const newAccessToken = jwtHelpers.createToken(
    { id: isUserExist.id, role: isUserExist.role },
    config.secret as Secret,
    config.secret_expires_in as string,
  );
  console.log(newAccessToken, 'new AccessToken');

  return {
    accessToken: newAccessToken,
  };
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
      "1d"
      // config.secret_expires_in as string,
    );

    return {
      token,
    };
  }
};

const changePassword = async (
  userData: JwtPayload,
  payload: {
    oldPassword: string;
    newPassword: string;
    confirmPassword?: string;
  },
) => {
  if (!userData.id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'token is required.');
  }

  if (payload.newPassword != payload.confirmPassword) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "New password & confirm password does't match",
    );
  }
  delete payload?.confirmPassword;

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
    throw new ApiError(httpStatus.BAD_REQUEST, 'Old password is incorrect!');
  }

  // Hash the new password
  const newHashedPassword = await hash(
    payload.newPassword,
    Number(config.bycrypt_salt_rounds),
  );
  const data = {
    password: newHashedPassword,
  };

  // console.log(data);

  await prisma.user.update({
    where: { id: userData.id },
    data,
  });

  return null;
};

const forgetPassword = async (userEmail: { email: string }) => {
  // Validate email format
  // console.log(userEmail);

  // console.log(userEmail.email);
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
  await sendResetPassMail(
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
// admin access only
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
  // console.log(token, 'token');
  // console.log(payload.email, 'token');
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

  // console.log(isVarified, 'uertoken');

  const password = await bcrypt.hash(
    newPassword,
    Number(config.bycrypt_salt_rounds),
  );
  // console.log(password);

  await prisma.user.update({
    where: {
      email: isVarified.email,
    },
    data: {
      password,
    },
  });
};

// login
const accessUser = async (data: ILoginUser) => {
  //   * Find user with email
  const findUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
    select: {
      id: true,
      email: true,
      password: true,
      role: true,
      isVerified: true,
    },
  });

  const findAdmin = await prisma.user.findUniqueOrThrow({
    where: {
      email: 'bizus787@gmail.com',
    },
    select: {
      id: true,
      email: true,
      password: true,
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
    if (!bcrypt.compareSync(data.password, findAdmin.password)) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'Invalid Credentials');
    }

    // * Issue token to user
    const payloadData = {
      id: findUser.id,
      email: findUser.email,
      role: findUser.role,
      isVerified: findUser.isVerified,
    };

    const token = createToken(
      payloadData,
      config.secret as string,
      "3h"
      // config.secret_expires_in as string,
    );

    return {
      token,
      user: findUser,
    };
  }
};

export const Services = {
  registerUser,
  verifyToken,
  resendOtp,

  userLogin,
  refreshToken,

  AdminUserLogin,
  changePassword,
  forgetPassword,
  resetPassword,

  getDataById,
  updateDataById,
  deleteDataById,
  accessUser,
};
