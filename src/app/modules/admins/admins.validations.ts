import { z } from 'zod';

const changePassword = z.object({
  body: z.object({
    newPassword: z.string({
      required_error: 'newPassword is required',
    }),

    confirmPassword: z.string({
      required_error: 'confirmPassword is required',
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
  changePassword,
  refreshTokenZodSchema
};
