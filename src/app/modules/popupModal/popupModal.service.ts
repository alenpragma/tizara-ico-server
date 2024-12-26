import { AnnouncementPopup } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const create = async (data: AnnouncementPopup): Promise<AnnouncementPopup> => {
  const res = await prisma.announcementPopup.findFirst();
  if (res) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Pop up already exist');
  }

  const result = await prisma.announcementPopup.create({
    data,
  });

  return result;
};

const getAllFromDB = async (): Promise<AnnouncementPopup | null> => {
  const result = await prisma.announcementPopup.findFirst({
    where: {
      isActive: true,
    },
  });

  return result;
};

const getAdminsFromDB = async (): Promise<AnnouncementPopup | null> => {
  const result = await prisma.announcementPopup.findFirst({});

  return result;
};

const updateDataById = async (
  id: string,
  payload: Partial<AnnouncementPopup>,
): Promise<AnnouncementPopup> => {
  const result = await prisma.announcementPopup.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

export const Services = {
  create,
  getAllFromDB,
  updateDataById,
  getAdminsFromDB,
};
