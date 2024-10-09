import { Payment, Prisma } from '@prisma/client';
import axios from 'axios';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';
import { paginationHelpers } from '../../../helpers/paginationHelper';
import { IGenericResponse } from '../../../interfaces/common';
import { IPaginationOptions } from '../../../interfaces/pagination';
import prisma from '../../../shared/prisma';
import { depositsSearchableFields } from './cryptomus.constants';
import { IFilterRequest } from './cryptomus.interface';
import { createPayment } from './cryptomus.utils';

const createPaymentForUser = async (
  user: JwtPayload | null,
  paylode: { amount: number },
) => {
  if (!user) {
    throw new ApiError(httpStatus.BAD_GATEWAY, ' user not found');
  }
  const paymentData = await createPayment(paylode);

  if (paymentData) {
    await prisma.payment.create({
      data: {
        userId: user.id,
        orderId: paymentData.order_id,
        desc: paymentData.order_description,
        priceAmount: paymentData.price_amount,
      },
    });

    return paymentData;
  } else {
    throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'Payment Failed');
  }
};

const iPn = async (data: any) => {
  console.log(data, 'call back data');

  const { payment_status, order_id, payment_id } = data;

  const response1 = await axios.get(
    `https://api.nowpayments.io/v1/payment/${payment_id}`,
    {
      headers: {
        'x-api-key': config.now_payment_key,
        'Content-Type': 'application/json',
      },
    },
  );
  console.log(response1, 'response1');

  if (payment_status === 'finished') {
    console.log(payment_status);

    const response = await axios.get(
      `https://api.nowpayments.io/v1/payment/${order_id}`,
      {
        headers: {
          'x-api-key': config.now_payment_key,
          'Content-Type': 'application/json',
        },
      },
    );
    console.log(response.data, 'response.data');

    if (response.data) {
      const paymentIdString = String(response.data.order_id);

      const findUserOrder = await prisma.payment.findFirst({
        where: {
          orderId: paymentIdString,
        },
      });

      // Check if the order exists
      if (!findUserOrder) {
        throw new ApiError(httpStatus.NOT_FOUND, 'Order not found');
      }

      // Update the payment status to 'COMPLETED' (or another status)
      await prisma.payment.update({
        where: {
          id: findUserOrder.id, // Use the unique payment ID
        },
        data: {
          status: 'APPROVE', // Or other status based on the business logic
        },
      });

      // Update the user's wallet with the deposit
      await prisma.wallet.update({
        where: {
          userId: findUserOrder.userId, // Reference the userId from the payment record
        },
        data: {
          depositWallet: {
            increment: parseFloat(findUserOrder.priceAmount || '0'), // Increment wallet with the payment amount
          },
        },
      });
    }

    // await updateUserDepositWallet(order_id, amount_paid, pay_currency);
    // return 'IPN received, deposit wallet updated';
  } else {
    console.log('Payment not completed, no update to deposit wallet');
    // res.status(200).send('IPN received, no action taken');
  }
  return;
};

const getAllFromDB = async (
  filters: IFilterRequest,
  options: IPaginationOptions,
): Promise<IGenericResponse<Payment[]>> => {
  const { limit, page, skip } = paginationHelpers.calculatePagination(options);
  const { searchTerm, ...filterData } = filters;

  const andCondations = [];

  if (searchTerm) {
    andCondations.push({
      OR: depositsSearchableFields.map(field => ({
        [field]: {
          contains: searchTerm,
          mode: 'insensitive',
        },
      })),
    });
  }
  // filter data
  if (Object.keys(filterData).length > 0) {
    andCondations.push({
      AND: Object.keys(filterData).map(key => ({
        [key]: {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          equals: (filterData as any)[key],
        },
      })),
    });
  }
  const whereConditions: Prisma.PaymentWhereInput =
    andCondations.length > 0 ? { AND: andCondations } : {};

  const result = await prisma.payment.findMany({
    where: whereConditions,
    include: {
      user: {
        select: {
          id: true,
          name: true,
          email: true,
        },
      },
    },
    skip,
    take: limit,
    orderBy:
      options.sortBy && options.sortOrder
        ? { [options.sortBy]: options.sortOrder }
        : {
            createdAt: 'desc',
          },
  });
  const total = await prisma.depositMethod.count({});
  // const total = await prisma.depositMethod.count({
  //   where: {
  //     AND: [...(andCondations.length > 0 ? [{ AND: andCondations }] : [])],
  //   },
  // });

  return {
    meta: {
      total,
      page,
      limit,
    },
    data: result,
  };
};

export const Services = {
  createPaymentForUser,
  iPn,

  getAllFromDB,
};
