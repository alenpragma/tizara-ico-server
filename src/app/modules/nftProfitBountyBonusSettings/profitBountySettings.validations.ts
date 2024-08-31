import { z } from 'zod';

const createZodSchema = z.object({
  body: z.object({
    levelOne: z.number({
      required_error: 'levelOne is required',
    }),
    levelTwo: z.number({
      required_error: 'levelTwo is required',
    }),
    levelThree: z.number({
      required_error: 'levelThree is required',
    }),
    levelFour: z.number({
      required_error: 'levelFour is required',
    }),
    levelFive: z.number({
      required_error: 'levelFive is required',
    }),
    levelSix: z.number({
      required_error: 'levelSix is required',
    }),
  }),
});

const updateZodSchema = z.object({
  body: z.object({
    levelOne: z.number().optional(),
    levelTwo: z.number().optional(),
    levelThree: z.number().optional(),
    levelFour: z.number().optional(),
    levelFive: z.number().optional(),
    levelSix: z.number().optional(),
  }),
});

export const BonusBountySettingsValidation = {
  createZodSchema,
  updateZodSchema,
};
