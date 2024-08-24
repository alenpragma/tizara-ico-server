import { z } from 'zod';

const createNftZodSchema = z.object({
  data: z.object({
    name: z.string({
      required_error: 'name is required',
    }),
    title: z.string({
      required_error: 'Network is required',
    }),
    quantity: z.string({
      required_error: 'quantity is required',
    }),
    price: z.string({
      required_error: 'price is required',
    }),
    walletName: z.string().optional(),

    dailyRoi: z.string({
      required_error: 'dailyRoi is required',
    }),
    duration: z.string({
      required_error: 'duration is required',
    }),
    status: z.string({}).optional(),
  }),
});

const updateNftZodSchema = z.object({
  body: z.object({
    name: z.string().optional(), // Marked as optional for update
    img: z.string().optional(),
    title: z.string().optional(),
    quantity: z.string().optional(),
    price: z.string().optional(),
    status: z.string().optional(),
  }),
});

export const NftValidation = {
  createNftZodSchema,
  updateNftZodSchema,
};
