import { z } from 'zod';

const updateZodSchema = z.object({
  body: z.object({
    levelOne: z
      .number()
      .min(0, { message: 'Level One must be greater than or equal to 0' })
      .optional(),
    levelTwo: z
      .number()
      .min(0, { message: 'Level Two must be greater than or equal to 0' })
      .optional(),
    levelThree: z
      .number()
      .min(0, { message: 'Level Three must be greater than or equal to 0' })
      .optional(),
    levelFour: z
      .number()
      .min(0, { message: 'Level Four must be greater than or equal to 0' })
      .optional(),
    levelFive: z
      .number()
      .min(0, { message: 'Level Five must be greater than or equal to 0' })
      .optional(),
    levelSix: z
      .number()
      .min(0, { message: 'Level Six must be greater than or equal to 0' })
      .optional(),
    levelSeven: z
      .number()
      .min(0, { message: 'Level Seven must be greater than or equal to 0' })
      .optional(),
    levelEight: z
      .number()
      .min(0, { message: 'Level Eight must be greater than or equal to 0' })
      .optional(),
    levelNine: z
      .number()
      .min(0, { message: 'Level Nine must be greater than or equal to 0' })
      .optional(),
    levelTen: z
      .number()
      .min(0, { message: 'Level Ten must be greater than or equal to 0' })
      .optional(),
  }),
});

export const LevelValidation = {
  updateZodSchema,
  // updateZodSchema,
};
