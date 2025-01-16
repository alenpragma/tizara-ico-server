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

export const AuthValidation = {
  changePassword,
};
