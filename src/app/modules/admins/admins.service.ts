import { Admin } from '@prisma/client';
import bcrypt from 'bcryptjs';
import httpStatus from 'http-status';
import { Secret } from 'jsonwebtoken';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';
import { jwtHelpers } from '../../../helpers/jwtHelpers';
import prisma from '../../../shared/prisma';
import { IRefreshTokenResponse } from '../auth/auth.controller';
import { ILoginUser } from '../auth/auth.interface';
import { createToken } from '../auth/auth.utils';
import { IloginAdminResponse } from './admins.interface';

const create = async (paylode: Admin) => {
  const findFirst = await prisma.admin.findFirst({
    where: {
      email: paylode.email,
    },
  });

  if (paylode.role === 'SUPER_ADMIN') {
    const findSuper = await prisma.admin.findFirst({
      where: {
        role: 'SUPER_ADMIN',
      },
    });
    if (findSuper) {
      throw new ApiError(httpStatus.BAD_REQUEST, 'SUPER ADMIN exist');
    }
  }

  if (findFirst) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Email already user');
  }
  const salt = bcrypt.genSaltSync(11);
  paylode.password = bcrypt.hashSync(paylode.password, salt);
  const admin = await prisma.admin.create({
    data: paylode,
  });
  return admin;
};

const AdminLogin = async (data: ILoginUser): Promise<IloginAdminResponse> => {
  const findUser = await prisma.admin.findUnique({
    where: {
      email: data.email,
    },
  });

  if (!findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Admin not found');
  }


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

  const refreshToken = jwtHelpers.createToken(
    payloadData,
    config.refresh_secret as Secret,
    config.refresh_secret_expires_in as string,
  );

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

  const isUserExist = await prisma.admin.findUnique({
    where: {
      id,
    },
  });
  if (!isUserExist) {
    throw new ApiError(httpStatus.NOT_FOUND, 'admin Does not exist');
  }

  // genatate new token

  const newAccessToken = jwtHelpers.createToken(
    { id: isUserExist.id, role: isUserExist.role },
    config.secret as Secret,
    config.secret_expires_in as string,
  );

  return {
    accessToken: newAccessToken,
  };
};



const changePassword = async (id: string, payload: any) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'user is required.');
  }

  if (payload.password != payload.confirmPassword) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      "New password & confirm password does't match",
    );
  }
  if (payload.password) {
    const salt = bcrypt.genSaltSync(11);
    payload.password = bcrypt.hashSync(payload.password, salt);

    delete payload.confirmPassword;
  }

  // Checking if the user exists
  const user = await prisma.admin.findUnique({
    where: { id: id },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'This user is not found!');
  }
  console.log(payload);

  await prisma.admin.update({
    where: { id },
    data: {
      ...payload,
    },
  });

  return null;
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
  const user = await prisma.admin.findFirst({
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

const getdata = async () => {
  const data = await prisma.admin.findMany({
    take: 50,
  });
  return data;
};

const getProfile = async (id: string): Promise<Admin | null> => {
  const result = await prisma.admin.findUnique({
    where: { id },
  });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User Not Found');
  }

  return result;
};

export const Services = {
  create,
  AdminLogin,
  changePassword,
  resetPassword,
  getdata,
  getProfile,
  refreshToken
};
