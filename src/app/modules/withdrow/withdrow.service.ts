import httpStatus from 'http-status';
import { JwtPayload } from 'jsonwebtoken';
import config from '../../../config';
import { adminWallet, paymentDomainName } from '../../../config/constant';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

type IWithdrawData = {
  to: string;
  amount: number;
};

const withdrowRequests = async (
  user: JwtPayload | null,
  data: IWithdrawData,
): Promise<void> => {
  if (!user) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Token not provided');
  }

  const findUser = await prisma.user.findUnique({
    where: { id: user.id },
  });
  if (!user || !user.id) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found!');
  }
  if (findUser?.isKycVerifyed == false) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'You are not KYC Verified');
  }

  if (!findUser) {
    throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
  }

  const wallet = await prisma.wallet.findUnique({
    where: { userId: user.id },
  });

  if (!wallet) {
    throw new ApiError(httpStatus.NOT_FOUND, 'Wallet not found');
  }

  if (1000 > data.amount) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Minimum withraw 1000 Tizara');
  }

  if (wallet.icoWallet < data.amount) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Your balance is low');
  }
  const fee = 10;
  const withdrowData = {
    to: data.to,
    from: adminWallet,
    value: data.amount,
    domain_name: paymentDomainName,
    sender_private_key: config.wallet_secret_key,
    jwt_token: config.jwt_token,
    secret_key: config.secret_key,
  };

  await prisma.wallet.update({
    where: { id: wallet.id },
    data: {
      icoWallet: { decrement: data.amount },
    },
  });
  withdrowData.value -= fee;

  const response = await fetch(
    'https://web3.blockmaster.info/api/send-usdt-transaction',
    {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(withdrowData),
    },
  );
  const resData = await response.json();

  await prisma.tizaraWithdrowHistory.create({
    data: {
      to: data.to,
      amount: data.amount,
      from: adminWallet,
      userId: user.id,
      hash: resData.tx_hash || ' ',
      desc: fee.toString(),
    },
  });
};

export const Services = {
  withdrowRequests,
};
