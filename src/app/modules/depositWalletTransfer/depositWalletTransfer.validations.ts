import { z } from 'zod';

const depositWalletWithdrawZodSchema = z.object({
  body: z.object({
    amount: z
      .number({
        required_error: 'amount is required',
      })
      .min(10, { message: 'Amount must be at least 10' }),
    address: z.string({
      required_error: 'address is required',
    }),
  }),
});

const depositWalletWithdrawRequestARZodSchema = z.object({
  body: z.object({
    status: z.string({
      required_error: 'status is required',
    }),
  }),
});

export const DepositWalletValidation = {
  depositWalletWithdrawZodSchema,
  depositWalletWithdrawRequestARZodSchema,
};
