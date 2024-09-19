import { z } from 'zod';

const createZodSchema = z.object({
  body: z.object({
    planName: z.string({
      required_error: 'Plan name is required',
    }),
    duration: z.string({
      required_error: 'Duration is required',
    }),
    apy: z.number().min(1, {
      message: 'APY must be at least 1',
    }),
    dailyRoy: z.number().min(0, {
      message: 'Daily Royalties must be at least 0',
    }),
    stakeAmount: z.number().min(1, {
      message: 'Stake amount must be at least 1',
    }),
    wallet: z.enum(['nativewallet', 'mywallet', 'icowallet'], {
      required_error: 'Wallet type is required',
    }),
    planId: z
      .string({
        required_error: 'Plan ID is required',
      })
      .uuid('Invalid Plan ID format'),
  }),
});

const updateZodSchema = z.object({
  body: z.object({
    planName: z
      .string({
        required_error: 'Payment Method is required',
      })
      .optional(),
    duration: z
      .string({
        required_error: 'Network is required',
      })
      .optional(),
    minimum: z.number().min(1, { message: 'Minimum is required' }).optional(),
    status: z
      .string()
      .refine(val => val === 'ACTIVE' || val === 'INACTIVE', {
        message: "Status must be either 'ACTIVE' or 'INACTIVE'",
      })
      .optional(),
  }),
});

export const StackCoinPlanValidation = {
  createZodSchema,
  updateZodSchema,
};
