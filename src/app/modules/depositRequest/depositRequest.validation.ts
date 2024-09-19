import { z } from 'zod';
import { depositRequestStatus } from './depositRequest.constance';

const create = z.object({
  body: z.object({
    amount: z.string({
      required_error: 'amount is required',
    }),
    trxId: z.string({
      required_error: 'TrxId is required',
    }),
    depositMethodId: z.string({
      required_error: 'Deposit Method is required',
    }),
  }),
});

const update = z.object({
  body: z.object({
    status: z.enum([...depositRequestStatus] as [string, ...string[]]),
  }),
});

 

export const DepositRequestValidation = {
  create,
  update,
};
