import {
  NFTProfitBountyBonusLevel,
  ProfitBountyBonusLevel,
} from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

const create = async (
  data: ProfitBountyBonusLevel,
): Promise<NFTProfitBountyBonusLevel> => {
  const rcmData = await prisma.nFTProfitBountyBonusLevel.findFirst();

  if (rcmData) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'NFt Profit bounty settings already exist',
    );
  }

  const result = await prisma.nFTProfitBountyBonusLevel.create({
    data,
  });

  return result;
};

const getAllFromDB = async (): Promise<ProfitBountyBonusLevel[]> => {
  const result = await prisma.nFTProfitBountyBonusLevel.findMany({});

  return result;
};

const updateDataById = async (
  id: string,
  payload: Partial<NFTProfitBountyBonusLevel>,
): Promise<NFTProfitBountyBonusLevel> => {
  const result = await prisma.nFTProfitBountyBonusLevel.update({
    where: {
      id,
    },
    data: payload,
  });
  return result;
};

// const getAllHistoryFromDB = async (
//   id: string,
//   options: IPaginationOptions,
// ): Promise<IGenericResponse<ProfitBountyHistory[]>> => {
//   if (!id) {
//     throw new ApiError(httpStatus.BAD_REQUEST, 'user not founr');
//   }
//   const { page, limit, skip } = paginationHelpers.calculatePagination(options);

//   const result = await prisma.profitBountyHistory.findMany({
//     where: {
//       userId: id,
//     },
//     include: {
//       dailyBonus: {
//         include: {
//           userStake: {
//             select: {
//               userId: true,
//               planName: true,
//               duration: true,
//               user: {
//                 select: {
//                   email: true,
//                   name: true,
//                 },
//               },
//             },
//           },
//         },
//       },
//     },
//     skip,
//     take: limit,
//     orderBy: {
//       createdAt: 'desc',
//     },
//   });

//   const total = await prisma.dailyBonus.count({
//     where: {
//       userId: id,
//     },
//   });
//   return {
//     meta: {
//       total,
//       page,
//       limit,
//     },
//     data: result,
//   };
// };

// const getAllAdminHistoryFromDB = async (
//   options: IPaginationOptions,
// ): Promise<IGenericResponse<ProfitBountyHistory[]>> => {
//   const { page, limit, skip } = paginationHelpers.calculatePagination(options);

//   const result = await prisma.profitBountyHistory.findMany({
//     include: {
//       dailyBonus: {
//         include: {
//           userStake: {
//             select: {
//               userId: true,
//               planName: true,
//               duration: true,
//               user: {
//                 select: {
//                   email: true,
//                   name: true,
//                 },
//               },
//             },
//           },
//         },
//       },
//     },
//     skip,
//     take: limit,
//     orderBy: {
//       createdAt: 'desc',
//     },
//   });

//   const total = await prisma.dailyBonus.count({});
//   return {
//     meta: {
//       total,
//       page,
//       limit,
//     },
//     data: result,
//   };
// };

export const Services = {
  create,
  getAllFromDB,
  updateDataById,

  // // for history
  // getAllHistoryFromDB,
  // getAllAdminHistoryFromDB,
};
