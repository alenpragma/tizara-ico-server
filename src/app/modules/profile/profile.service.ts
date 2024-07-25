import { User } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

type IUser = {
  id: string;
  name: string;
  email: string;
  role: string | null;
  phone: string;
  password?: string;
  referralCode: string;
  myReferralCode: string;
  profileImage: string | null;
  createdAt: Date;
  updatedAt: Date;

  count?: string | number | undefined;
};

const getProfile = async (email: string): Promise<IUser | null> => {
  const result = await prisma.user.findUnique({
    where: { email },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      referralCode: true,
      isActive: true,
      isRcm: true,
      status: true,
      role: true,
      profileImage: true,
      isVerified: true,
      myReferralCode: true,
      referralCount: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User Not Found');
  }

  return result;
};

const getMyTeam = async (email: string): Promise<IUser[]> => {
  const userId = await prisma.user.findUnique({
    where: {
      email: email,
    },
  });

  const result = await prisma.user.findMany({
    where: {
      referralCode: userId?.myReferralCode,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      referralCode: true,
      isVerified: true,
      isActive: true,
      isRcm: true,
      myReferralCode: true,
      profileImage: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return result;
};

const updateDataById = async (
  id: string,
  payload: Partial<User>,
): Promise<IUser> => {
  const result = await prisma.user.update({
    where: {
      id,
    },
    data: {
      name: payload?.name,
      phone: payload?.phone,
      email: payload?.email,
    },
    select: {
      id: true,
      name: true,
      email: true,
      role: true,
      phone: true,
      referralCode: true,
      myReferralCode: true,
      profileImage: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return result;
};

export const Services = {
  getProfile,
  updateDataById,
  getMyTeam,
};

