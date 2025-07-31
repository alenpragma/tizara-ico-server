import { Wallet } from '@prisma/client';
import axios from 'axios';
import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { logger } from '../../../shared/logger';
import prisma from '../../../shared/prisma';

export const createInvoice = async (user: any, payload: any) => {

  const invoiceData = {
    chain_id: "56",
    type: "token",
    contract_address: "0x0a30F4BC6D57bA1Be0f1ac117de97E6D4889420d",
    token_name: "TIZARA",
    user_id: "8",
    amount: payload.amount,
    // webhook_url: "https://api.ara.co/api/v1/autoPayRoutes/ipn",
    webhook_url: "https://webhook.site/bbf2771e-96c6-4261-ba72-1366298d487e",
  }

  try {
    const url = 'https://evm.blockmaster.info/api/create_invoice';

    const response = await axios.post(url, invoiceData, {
      headers: {
        Accept: "application/json",
      },
    });

    await prisma.payment.create({
      data: {
        userId: user.id,
        payAmountNum: payload.amount,
        orderId: response.data.data.invoice_id,
      },
    });

    logger.info(`INVOICE CREATED  => ${JSON.stringify(response.data)}`);


    return response.data;
  } catch (error: any) {
    console.log('Invoice creation failed:', error);
    // errorlogger.error('Invoice creation failed:', error || error.message);
    throw new ApiError(httpStatus.BAD_REQUEST, 'Failed to create invoice');
  }
};

const ipnService = async (payload: any): Promise<Wallet | null> => {
  logger.info(`IPN: Recived Data=> ${JSON.stringify(payload)}`);

  // {
  //   "status": true,
  //   "message": "Transaction successful",
  //   "txHash": "0x6845c47b41d0cbe2e9a55a99396db6739f313edca4726c255b89cfdf2e12672a",
  //   "nonce": 0,
  //   "contract_address": "0xaC264f337b2780b9fd277cd9C9B2149B43F87904",
  //   "amount": "0.050000000000000000"
  //    ''
  // }

  if (payload.status === 'completed') {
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
          orderId: payload.invoice_id,
        },
        data: {
          hash: payload.txHash,
          status: 'APPROVE',
          payAmount: String(payload.amount),
          payAmountNum: Number(payload.amount),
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


