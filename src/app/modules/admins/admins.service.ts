/* eslint-disable @typescript-eslint/no-explicit-any */
import { Admin } from '@prisma/client';
import bcrypt, { compare, hash } from 'bcryptjs';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';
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
  // * Find user with email
  const findUser = await prisma.admin.findUnique({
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
  payload: {
    oldPassword: string;
    newPassword: string;
    confirmPassword?: string;
  },
) => {
  if (!userData.id) {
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

export const Services = {
  create,
  AdminLogin,
  changePassword,
};
