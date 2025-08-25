import { Wallet } from '@prisma/client';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';
import { generateUniqueEightDGCode } from '../auth/auth.utils';

const getWalletById = async (id: string): Promise<Wallet | null> => {
  const result = await prisma.wallet.findFirst({
    where: {
      userId: id,
    },
  });
  return result;
};

const updateWalletById = async (
  id: string,
  payload: Wallet,
): Promise<Wallet | null> => {
  console.log(payload);

  const currentWallet = await prisma.wallet.findUnique({
    where: { userId: id },
  });

  if (!currentWallet) {
    throw new ApiError(httpStatus.NOT_FOUND, 'This user is not found!');
  }

  //  validation
  if (
    (payload.depositWallet !== undefined &&
      currentWallet.depositWallet + payload.depositWallet < 0) ||
    (payload.icoWallet !== undefined &&
      currentWallet.icoWallet + payload.icoWallet < 0) ||
    (payload.rcmWallet !== undefined &&
      currentWallet.rcmWallet + payload.rcmWallet < 0) ||
    (payload.nativeWallet !== undefined &&
      currentWallet.nativeWallet + payload.nativeWallet < 0)
  ) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Wallet balance cannot be negative!',
    );
  }

  const updateData: Record<string, any> = {};

  if (payload.depositWallet !== undefined) {
    updateData.depositWallet = {
      increment: payload.depositWallet, // Use a - value to decrement
    };
  }
  if (payload.icoWallet !== undefined) {
    updateData.icoWallet = {
      increment: payload.icoWallet,
    };
  }
  if (payload.nativeWallet !== undefined) {
    updateData.nativeWallet = {
      increment: payload.nativeWallet,
    };
  }

  if (payload.rcmWallet !== undefined) {
    updateData.rcmWallet = {
      increment: payload.rcmWallet,
    };
  }

  const result = await prisma.wallet.update({
    where: {
      userId: id,
    },
    data: updateData,
  });

  const depositMethod = await prisma.depositMethod.findFirst({});

  if (!depositMethod) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Deposit method not found');
  }

  const dynamicKey = Object.keys(updateData)[0];

  const amountValue = updateData[dynamicKey]?.increment;
  const positiveAmountValue = Math.abs(amountValue);
  const trxId = generateUniqueEightDGCode();

  const depositData: any = {
    userId: id,
    depositMethodId: depositMethod.id,
    isAdminUpdate: true,
    amount: positiveAmountValue.toString(),
    address: `Processed by admin to ${dynamicKey.toLowerCase()}`,
    trxId: trxId,
  };

  depositData.status = 'APPROVE';

  await prisma.depositRequest.create({
    data: depositData,
  });

  return result;
};

const getWalleCount = async (): Promise<any> => {
  const result = await prisma.wallet.aggregate({
    _sum: {
      depositWallet: true,
      icoWallet: true,
      nativeWallet: true,
      stakeWallet: true,
    },
  });

  const totalBuyCoinHistory = await prisma.buyCoinHistory.aggregate({
    _sum: {
      coinAmount: true,
      totalPrice: true
    }
  })

  const paymentSum = await prisma.payment.aggregate({
    where: {
      status: "APPROVE",
      desc: { in: ["USDT", "TIZARA"] },
    },
    _sum: {
      payAmountNum: true,
    },
  });


  return {
    wallet: result._sum,
    totalBuyCoinHistory: totalBuyCoinHistory._sum,
    paymentSum
  };

};

const updateDataById = async (id: string, payload: Wallet): Promise<any> => {
  const findWallet = await prisma.wallet.findFirst({
    where: {
      id,
    },
  });

  if (!findWallet) {
    throw new ApiError(httpStatus.BAD_GATEWAY, 'not Found');
  }
  // if (findWallet.icoWallet < payload.icoWallet) {
  //   throw new ApiError(httpStatus.BAD_GATEWAY, 'to many amount');
  // }

  // if (findWallet.stakeWallet < payload.stakeWallet) {
  //   throw new ApiError(httpStatus.BAD_GATEWAY, 'stakeWallet to many amount');
  // }
  const result = await prisma.wallet.update({
    where: {
      id,
    },
    data: {
      ...payload,
    },
  });

  return result;
};

const findwallet = async (): Promise<any> => {
  const users = await prisma.wallet.findMany({
    where: {
      stakeWallet: {
        gt: 0, // Only users with a stakeWallet balance greater than 0
      },
      user: {
        userStake: {
          none: {
            stakeAmount: { gt: 0 }, // Ensure no UserStake with a stakeAmount greater than 0 exists
          },
        },
      },
    },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          name: true,
        },
      },
    },
  });

  return users;
};

export const Services = {
  getWalletById,
  getWalleCount,
  updateWalletById,
  updateDataById,
  findwallet,
};
