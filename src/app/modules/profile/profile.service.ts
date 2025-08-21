import { User } from '@prisma/client';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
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
  privateKey?: string | null;
  address?: string | null;
  profileImage?: string | null;
  createdAt: Date;
  updatedAt: Date;

  count?: string | number | undefined;
};

const getProfile = async (user: JwtPayload | null): Promise<IUser | null> => {
  const result = await prisma.user.findUnique({
    where: { id: user!.id },
    select: {
      id: true,
      name: true,
      email: true,
      phone: true,
      referralCode: true,
      address: true,
      isActive: true,
      isRcm: true,
      isVerified: true,
      status: true,
      rank: true,
      role: true,
      myReferralCode: true,
      referralCount: true,
      profileImage: true,
      nidPassFront: true,
      nidPassback: true,
      identificationNo: true,
      isProfileVerifyed: true,
      isSpecialRcm: true,
      isPhoneVerifyed: true,
      isFronNidPassVerifyed: true,
      isBackNidPassVerifyed: true,
      isKycVerifyed: true,
      kycStatus: true,
      message: true,
      createdAt: true,
      updatedAt: true,
    },
  });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User Not Found');
  }

  return result;
};

const getMyTeam = async (
  email: string,
  options: IPaginationOptions,
): Promise<IGenericResponse<IUser[]>> => {
  // console.log(options);

  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const user = await prisma.user.findUnique({
    where: {
      email: email,
    },
  });

  const result = await prisma.user.findMany({
    where: {
      referralCode: user?.myReferralCode,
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
      privateKey: true,
      address: true,
      isRcm: true,
      myReferralCode: true,
      profileImage: true,
      createdAt: true,
      updatedAt: true,
    },
    skip,
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
  });

  const total = await prisma.user.count({
    where: {
      referralCode: user?.myReferralCode,
    },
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

const updateDataById = async (
  id: string,
  payload: Partial<User>,
): Promise<IUser> => {
  console.log(payload);

  if (payload.nidPassFront != undefined) {
    payload.kycStatus = 'PENDING';
  }
  if (payload.nidPassback != undefined) {
    payload.kycStatus = 'PENDING';
  }
  if (payload.identificationNo) {
    payload.kycStatus = 'PENDING';
  }

  const result = await prisma.user.update({
    where: {
      id,
    },
    data: {
      profileImage: payload?.profileImage,
      nidPassFront: payload?.nidPassFront,
      nidPassback: payload?.nidPassback,
      kycStatus: payload?.kycStatus,
      identificationNo: payload?.identificationNo,
      name: payload?.name,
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

const updateAddressById = async (
  id: string,
  payload: Partial<User>,
): Promise<IUser> => {
  // console.log(payload, 'payload');
  const result = await prisma.user.update({
    where: {
      id,
    },
    data: {
      address: payload?.address,
      privateKey: payload?.privateKey,
    },
  });

  return result;
};

const getProfileById = async (id: string): Promise<any> => {
  const result = await prisma.user.findUnique({
    where: { id },
  });
  if (!result) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User Not Found');
  }

  return result;
};

const getUserByIdentificationNo = async (
  identificationNo: string,
): Promise<any> => {
  const result = await prisma.user.findFirst({
    where: {
      identificationNo: identificationNo,
    },
  });

  return result;
};

export const Services = {
  getProfile,
  updateDataById,
  getMyTeam,
  updateAddressById,
  getProfileById,
  getUserByIdentificationNo,
};
