import { Ticket, TicketUpdate } from '@prisma/client';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';

const create = async (
  user: JwtPayload | null,
  data: Ticket,
): Promise<Ticket> => {
  data.userId = user!.id;

  const result = await prisma.ticket.create({
    data,
  });

  return result;
};

const adminReplyToTicket = async (
  user: JwtPayload | null,
  paylode: TicketUpdate,
): Promise<TicketUpdate> => {
  if (!user) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'User must be authenticated to reply to tickets.',
    );
  }

  const findTicket = await prisma.ticket.findUniqueOrThrow({
    where: {
      id: paylode.ticketId,
    },
  });

  paylode.role = user.role;

  if (user.role == 'SUPER_ADMIN') {
    paylode.role = 'ADMIN';
  }

  paylode.userId = findTicket.userId;

  const result = await prisma.ticketUpdate.create({
    data: paylode,
  });

  return result;
};

const getAllFromDB = async (
  user: any,
  options: IPaginationOptions,
): Promise<IGenericResponse<Ticket[]>> => {
  const userId = await prisma.user.findUnique({
    where: {
      id: user.id,
    },
  });

  const { page, limit, skip } = paginationHelpers.calculatePagination(options);

  const result = await prisma.ticket.findMany({
    where: {
      userId: userId?.id,
    },
    include: {
      updates: true,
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

const getByIdFromDB = async (user: any, id: string): Promise<Ticket | null> => {
  const userId = await prisma.user.findUnique({
    where: {
      email: user.id,
    },
  });

  const result = await prisma.ticket.findUnique({
    where: {
      id: id,
    },
    include: {
      updates: true,
    },
  });

  return result;
};

const updateDataById = async (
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
  adminReplyToTicket,

  //
  getAllFromDB,
  updateDataById,
  getByIdFromDB,
};
