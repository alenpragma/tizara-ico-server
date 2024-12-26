import { z } from 'zod';

const createZodSchema = z.object({
  body: z.object({
    title: z.string({
      message: 'ticket titke is required',
    }),

    description: z.string({
      message: 'description is required',
    }),
  }),
});

const updateZodSchema = z.object({
  body: z.object({
    title: z.string({
      message: 'ticket titke is required',
    }),

    description: z.string({
      message: 'description is required',
    }),
  }),
});

export const TicketValidation = {
  createZodSchema,
  updateZodSchema,
};
