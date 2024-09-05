import { z } from 'zod';

const updatwithdrowZodSchema = z.object({
  body: z.object({
    depositWallet: z.number().optional(),
  }),
});

export const WalletValidation = {
  updatwithdrowZodSchema,
};
