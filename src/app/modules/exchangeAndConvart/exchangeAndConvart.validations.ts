import { z } from 'zod';

const convartNftToMyWalletZodSchema = z.object({
  body: z.object({
    usd: z.number(),
  }),
});

export const ExchangeConvartValidation = {
  convartNftToMyWalletZodSchema,
};
