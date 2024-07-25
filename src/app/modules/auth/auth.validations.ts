import { z } from 'zod';

const authZodSchema = z.object({
  body: z.object({
    name: z.string({
      required_error: 'name Method is required',
    }),
    email: z
      .string({
        required_error: 'Email is required',
      })
      .email({ message: 'Invalid email address' }),

    password: z.string({
      required_error: 'password  is required',
    }),
    phone: z.number().min(10, { message: 'Invalid phone' }),
  }),
});

export const AuthValidation = {
  authZodSchema,
};
