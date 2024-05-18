import { z } from 'zod';

const createDepositMethodZodSchema = z.object({
  body: z.object({
    paymentMethod: z.string({
      required_error: 'Payment Method is required',
    }),
    network: z.string({
      required_error: 'Network is required',
    }),
    walletNo: z.string({
      required_error: 'Wallet No is required',
    }),
    minimum: z.number().min(1, { message: 'minimum is required' }),
    maximum: z.number({
      required_error: 'Maximum is required',
    }),
    status: z.string({}).optional(),
  }),
});

const updateDepositMethodZodSchema = z.object({
  body: z.object({
    paymentMethod: z
      .string({
        required_error: 'Payment Method is required',
      })
      .optional(), // Marked as optional for update
    network: z
      .string({
        required_error: 'Network is required',
      })
      .optional(), // Marked as optional for update
    walletNo: z
      .string({
        required_error: 'Wallet No is required',
      })
      .optional(), // Marked as optional for update
    minimum: z.number().min(1, { message: 'Minimum is required' }).optional(), // Marked as optional for update
    maximum: z
      .number({
        required_error: 'Maximum is required',
      })
      .optional(), // Marked as optional for update
    status: z
      .string()
      .optional()
      .refine(val => val === 'ACTIVE' || val === 'INACTIVE', {
        message: "Status must be either 'ACTIVE' or 'INACTIVE'",
      }),
  }),
});

export const DepositMethodValidation = {
  createDepositMethodZodSchema,
  updateDepositMethodZodSchema,
};
