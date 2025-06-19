import { Wallet } from '@prisma/client';
import axios from 'axios';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { logger } from '../../../shared/logger';
import prisma from '../../../shared/prisma';


export const createInvoice = async (user: any, payload: any) => {
  console.log(payload);

  const url = 'https://payment.web3twenty.com/v2/api/invoices';

  const headers = {
    "x-license": "nlgbefc6387d82db1601ddd39584496c29757477cb7554389a73b80696cf551b7a3",
    "x-user-key": "GxNL0x",
  };

  const data = {
    merchantId: 'OFFICIAL_TIZARA',
    amount: payload.amount,
    currency: 'MUSD',
    blockchain: 'mind',
    expirationMinutes: 10,
    success_url: 'https://example.com/success',
    failed_url: 'https://example.com/33331',
    ipn_url: 'http://official.tizaracoin.com/api/v1/autoPayRoutes/ipa',
  };


  try {
    const response = await axios.post(url, data, { headers });

    await prisma.payment.create({
      data: {
        userId: user.id,
        priceAmount: data.amount.toString(),
        orderId: response.data.invoiceId,
      },
    });

    return response.data;
  } catch (error: any) {
    console.log('Invoice creation failed:', error);
    // errorlogger.error('Invoice creation failed:', error || error.message);
    throw new ApiError(httpStatus.BAD_REQUEST, 'Failed to create invoice');
  }
};

const ipnService = async (payload: any): Promise<Wallet | null> => {
  logger.info(`IPN: Recived Data=> ${JSON.stringify(payload)}`);

  if (payload.status === 'confirmed') {
    const payment = await prisma.payment.findFirst({
      where: {
        orderId: payload.bill_id,
      },
    })
    if (payment?.status !== 'PENDING') {
      return null
    }
    if (!payment || payment.status !== 'PENDING') {
      // If already processed, just return null or log it
      logger.info(`already processed => ${JSON.stringify(payment)}`);
      return null;
    }

    const findStakingUser = await prisma.user.findFirstOrThrow({
      where: {
        id: payment.userId,
      },
      select: {
        id: true,
      },
    });

    // nativeWallet
    const wallet = await prisma.wallet.update({
      where: {
        userId: findStakingUser.id
      },
      data: {
        nativeWallet: {
          increment: payload.paid_amount
        }
      }
    })

    await prisma.payment.updateMany({
      where: {
        orderId: payload.bill_id,
      },
      data: {
        status: 'APPROVE',
        payAmount: String(payload.paid_amount),
      }
    })

    logger.info(`successfully increment wallet => ${JSON.stringify(wallet)}`);
    return wallet;
  }
  return null;
};

export const Service = {
  createInvoice,
  ipnService,
};




/*
{
  bill_id: "nlgcfa44f86a1a570650edc86a3172844dd881a718",
  chain: {
    id: "9996",
    name: "MSC",
    nativeCoin: "MIND",
  },
  status: "confirmed",
  desired_amount: "0.001",
  payment_qr: "http://localhost:3001/qr/nlgcfa44f86a1a570650edc86a3172844dd881a718",
  pay_info: "RTX 5070",
  message: "Payment confirmed.",
  redirect_url: "https://example.com/success",
  paid_amount: "0.001",
}
*/

// {
//   "bill_id": "nlg454380a24d59f1483810f14dabc359b1c61172d",
//   "chain": {
//       "id": "9996",
//       "name": "MSC",
//       "nativeCoin": "MIND",
//       "token": {
//           "name": "ROOM",
//           "contractAddress": "0xF29945310FB89F2AA76Fb00EE758dEa72a1D8B0d"
//       }
//   },
//   "status": "confirmed",
//   "desired_amount": "5",
//   "payment_qr": "https://payment.web3twenty.com/api/qr/nlg454380a24d59f1483810f14dabc359b1c61172d",
//   "pay_info": "PanCakeSwap",
//   "message": "Payment confirmed.",
//   "redirect_url": "https://success.com",
//   "paid_amount": "5"
// }
