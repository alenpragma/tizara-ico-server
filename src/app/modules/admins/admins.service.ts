import { Admin } from '@prisma/client';
import bcrypt, { hash } from 'bcryptjs';
import httpStatus from 'http-status';
import { Secret } from 'jsonwebtoken';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';
import { jwtHelpers } from '../../../helpers/jwtHelpers';
import prisma from '../../../shared/prisma';
import { ILoginUser } from '../auth/auth.interface';
import { createToken } from '../auth/auth.utils';

const create = async (paylode: Admin) => {
  const findFirst = await prisma.admin.findFirst({
    where: {
      email: paylode.email,
    },
  });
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

const AdminLogin = async (data: ILoginUser) => {
  const findUser = await prisma.admin.findUnique({
    where: {
      email: data.email,
    },
  });
  if (!findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Admin not found');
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

const changePassword = async (id: string, payload: any) => {
  if (!id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'user is required.');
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
    where: { id: id },
  });

  if (!user) {
    throw new ApiError(httpStatus.NOT_FOUND, 'This user is not found!');
  }

  // Hash the new password
  const newHashedPassword = await hash(
    payload.newPassword,
    Number(config.bycrypt_salt_rounds),
  );
  const data = {
    password: newHashedPassword,
  };
  await prisma.user.update({
    where: { id },
    data,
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
};
