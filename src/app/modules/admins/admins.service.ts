/* eslint-disable @typescript-eslint/no-explicit-any */
import { Admin } from '@prisma/client';
import bcrypt from 'bcryptjs';
import httpStatus from 'http-status';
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

export const Services = {
  create,
  AdminLogin,
};
