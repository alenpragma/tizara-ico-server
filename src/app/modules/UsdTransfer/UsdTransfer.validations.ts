import { z } from 'zod';

const transferZodSchema = z.object({
  body: z.object({
    amount: z
      .number({
        required_error: 'amount is required',
      })
      .min(1, { message: 'Amount must be at least 1' })
      .max(1000, { message: 'Amount must be at most 1000' }),
  }),
});

const transferToUserZodSchema = z.object({
  body: z.object({
    email: z
      .string({ required_error: 'email is required' })
      .email({ message: 'Invalid email address' }),
    amount: z
      .number({
        required_error: 'amount is required',
      })
      .min(1, { message: 'Amount must be at least 1' })
      .max(1000, { message: 'Amount must be at most 1000' }),
  }),
});

export const TransferValidation = {
  transferZodSchema,
  transferToUserZodSchema,
};
