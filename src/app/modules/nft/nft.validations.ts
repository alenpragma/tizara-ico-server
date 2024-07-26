import { z } from 'zod';

const createNftZodSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'name is required',
    }),
    img: z.string({
      required_error: 'img is required',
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
    status: z
      .boolean()
      .optional()
      .refine(val => val === true || val === false, {
        message: "Status must be either 'true' or 'false'",
      }),
  }),
});

export const NftValidation = {
  createNftZodSchema,
  updateNftZodSchema,
};
