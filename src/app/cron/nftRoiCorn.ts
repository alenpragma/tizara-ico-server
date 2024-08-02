import { Request, Response } from 'express';
import prisma from '../../shared/prisma';

// Function to calculate daily royalty and update wallets
const distributeDailyNFTRoi = async (req: Request, res: Response) => {
  console.log('start corn');
  try {
    const now = new Date();
    // console.log('start', now.toLocaleString());
    // Fetch all active user stakes
    const activeNfts = await prisma.nftPurchesHistory.findMany({
      where: { status: 'ACTIVE' },
    });

    console.log(activeNfts);

    for (const nft of activeNfts) {
      // console.log(nft);

      const startDate = new Date(nft.createdAt);
      const endDate = new Date(startDate);

      endDate.setDate(startDate.getDate() + (nft.duration, 10));
      console.log(endDate);

      endDate.setDate(startDate.getDate() + (nft.duration, 10));
      console.log(endDate);

      // Check if the end date has passed
      if (now >= endDate) {
        // Update the status of the expired stake to 'INACTIVE'
        await prisma.nftPurchesHistory.update({
          where: { id: nft.id },
          data: { status: 'INACTIVE' },
        });

        // console.log(`Stake ${stake.id} updated to INACTIVE`, updateToInactive);
      }

      await prisma.wallet.update({
        where: { userId: nft.userId },
        data: {
          depositWallet: {
            increment: nft.dailyRoi,
          },
        },
      });
      // save bonus history
      const roi = await prisma.nftDailyRoiHistory.create({
        data: {
          dailyRoi: nft.dailyRoi,
          userId: nft.userId,
          myNftId: nft.id,
        },
      });

      console.log(roi);

      // console.log(royHistory, 'royHistory ');
    }
    res.status(200).send('Daily royalty distribution completed.');
  } catch (error) {
    console.error('Error distributing daily royalty:', error);
  }
};

export default distributeDailyNFTRoi;
