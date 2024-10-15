import { Wallet } from '@prisma/client';
import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

type ITransfer = {
  amount: number;
};

type ITransferToUser = {
  amount: number;
  email: string;
};

const transferToDepositWalletService = async (
  user: JwtPayload | null,
  data: ITransfer,
): Promise<Wallet> => {
  const findUser = await prisma.user.findUnique({
    where: {
      id: user!.id,
    },
  });

  if (!user || !findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found!');
  }

  const wallet = await prisma.wallet.findUnique({
    where: {
      userId: user.id,
    },
  });

  if (!wallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Wallet Not Found!');
  }

  if (data.amount > wallet.nftWallet) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      `Insufficient NFT wallet balance`,
    );
  }

  // Proceed to update the wallet
  const updatedWallet = await prisma.wallet.update({
    where: {
      id: wallet.id,
    },
    data: {
      nftWallet: {
        decrement: data.amount,
      },
      depositWallet: {
        increment: data.amount,
      },
    },
  });

  return updatedWallet;
};

const transferUserToUserService = async (
  user: JwtPayload | null,
  data: ITransferToUser,
): Promise<Wallet> => {
  // Find the sending user

  if (data.amount < 10) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Minimum transfer 10 USD');
  }

  const findUser = await prisma.user.findUnique({
    where: {
      id: user!.id,
    },
  });

  if (!user || !findUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found!');
  }

  // Find the receiving user
  const findReciverUser = await prisma.user.findUnique({
    where: {
      email: data.email,
    },
  });

  if (findUser.email === findReciverUser?.email) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found');
  }
  if (!findReciverUser) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Receiver User Not Found!');
  }

  // Find the receiving user's wallet
  const reciverWallet = await prisma.wallet.findUnique({
    where: {
      userId: findReciverUser.id,
    },
  });

  if (!reciverWallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Receiver Wallet Not Found!');
  }

  // Find the sender's wallet
  const wallet = await prisma.wallet.findUnique({
    where: {
      userId: user.id,
    },
  });
  console.log(reciverWallet, wallet);

  if (!wallet) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Wallet Not Found!');
  }

  // Check if the sender has enough balance in their NFT wallet
  if (data.amount > wallet.depositWallet) {
    throw new ApiError(
      httpStatus.BAD_REQUEST,
      'Insufficient deposit wallet balance',
    );
  }
  console.log(reciverWallet, wallet);

  // Proceed to update both wallets: deduct from sender and add to receiver
  const [updatedSenderWallet] = await prisma.$transaction([
    // Update the sender's wallet: deduct the amount from the nftWallet
    prisma.wallet.update({
      where: {
        id: wallet.id,
      },
      data: {
        depositWallet: {
          decrement: data.amount,
        },
      },
    }),

    // Update the receiver's wallet: increment the amount in the depositWallet
    prisma.wallet.update({
      where: {
        id: reciverWallet.id,
      },
      data: {
        depositWallet: {
          increment: data.amount,
        },
      },
    }),
  ]);

  return updatedSenderWallet;
};

export const Services = {
  transferToDepositWalletService,
  transferUserToUserService,
  //
};
