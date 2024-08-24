import { z } from 'zod';

const updateZodSchema = z.object({
  body: z.object({
    depositWallet: z.number().optional(),
    icoWallet: z.number().optional(),
    nativeWallet: z.number().optional(),
    stakeWallet: z.number().optional(),
  }),
});

export const WalletValidation = {
  updateZodSchema,
};
