import { Ticket } from '@prisma/client';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';

const create = async (data: Ticket): Promise<Ticket> => {
  const result = await prisma.ticket.create({
    data,
  });

  return result;
};

// const getAllFromDB = async (): Promise<Ticket[]> => {
//   const result = await prisma.ticket.findMany({});

//   return result;
// };

const getAllFromDB = async (
  email: string,
  options: IPaginationOptions,
): Promise<IGenericResponse<Ticket[]>> => {
  const userId = await prisma.user.findUnique({
    where: {
      email: email,
    },
  });
  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.ticket.findMany({
    where: {
      userId: userId?.id,
    },
    skip,
    take: limit,
    orderBy: {
      createdAt: 'desc',
    },
  });
  const total = await prisma.ticket.count({
    where: {
      userId: userId?.id,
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

const updateRoomById = async (
  id: string,
  payload: Partial<Ticket>,
): Promise<Ticket> => {
  const result = await prisma.ticket.update({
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
  updateRoomById,
};
