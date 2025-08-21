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

const changePassZodSchema = z.object({
  body: z.object({
    oldPassword: z.string({
      required_error: 'oldPassword  is required',
    }),
    newPassword: z.string({
      required_error: 'newPassword  is required',
    }),
    confirmPassword: z.string({
      required_error: 'confirmPassword  is required',
    }),
  }),
});

const refreshTokenZodSchema = z.object({
  cookies: z.object({
    refreshToken: z.string({
      required_error: 'refreshToken is required',
    }),
  }),
});

export const AuthValidation = {
  authZodSchema,
  changePassZodSchema,
  refreshTokenZodSchema,
};
