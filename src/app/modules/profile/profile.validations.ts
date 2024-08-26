import { z } from 'zod';

const update = z.object({
  data: z.object({
    name: z.string().optional(),
  }),
});

export const ProfileValidation = {
  update,
};
