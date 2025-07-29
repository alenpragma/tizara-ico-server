import { Wallet } from '@prisma/client';
import axios from 'axios';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { errorlogger, logger } from '../../../shared/logger';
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
    // currency: 'MIND',
    // blockchain: 'mind',
    currency: 'TIZARA',
    blockchain: 'bsc',
    expirationMinutes: 15,
    success_url: 'https://official.tizaracoin.com/pay/success',
    failed_url: 'https://official.tizaracoin.com/pay/cancel',
    ipn_url: 'https://api.tizara.co/api/v1/autoPayRoutes/ipn',
  };


  try {
    const response = await axios.post(url, data, { headers });

    await prisma.payment.create({
      data: {
        userId: user.id,
        priceAmount: String(data.amount),
        orderId: response.data.invoiceId,
      },
    });
    logger.info(`INVOICE CREATED  => ${JSON.stringify(response.data)}`);

    return response.data;
  } catch (error: any) {
    console.log(error);

    errorlogger.error('Invoice creation failed:', error.data || error.message);
    throw new ApiError(httpStatus.BAD_REQUEST, 'Failed to create invoice');
  }
};

const ipnService = async (payload: any): Promise<Wallet | null> => {
  logger.info(`IPN: Recived Data=> ${JSON.stringify(payload)}`);

  if (payload.status === 'paid') {
    await prisma.$transaction(async (tx) => {

      const payment = await tx.payment.findFirst({
        where: {
          orderId: payload.invoiceId,
          status: "PENDING"
        },
      })
      logger.info(`FIND payment by order id => ${JSON.stringify(payment)}`);

      if (!payment || payment.status !== 'PENDING') {
        // If already processed, just return null or log it
        logger.info(`already processed => ${JSON.stringify(payment)}`);
        return null;
      }

      const findStakingUser = await tx.user.findFirstOrThrow({
        where: {
          id: payment.userId,
        },
        select: {
          id: true,
        },
      });

      // nativeWallet
      const wallet = await tx.wallet.update({
        where: {
          userId: findStakingUser.id
        },
        data: {
          nativeWallet: {
            increment: parseFloat(payload.amount)
          }
        }
      })

      await tx.payment.updateMany({
        where: {
          orderId: payload.invoiceId,
        },
        data: {
          hash: payload.txHash,
          status: 'APPROVE',
          payAmount: String(payload.amount),
          payAmountNum: Number(payload.amount)
        }
      })

      logger.info(`successfully increment wallet => ${JSON.stringify(wallet)}`);
      return wallet;
    })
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
