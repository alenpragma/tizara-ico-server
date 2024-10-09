import { z } from 'zod';

const create = z.object({
  body: z.object({
    walletName: z.enum(['dome', 'wagon', 'hotelAndResort', 'land'], {
      required_error: 'walletName is required',
    }),
    nftId: z
      .string({
        required_error: 'nft ID is required',
      })
      .uuid('Invalid nft ID format'),
  }),
});

export const NFTPurcheseValidation = {
  create,
};
