import { Request, Response } from 'express';
import prisma from '../../shared/prisma';

// distribute  monthlyRoi and update deposit  wallets

const distributeMonthlyNFTRoi = async (req: Request, res: Response) => {
  console.log('Start cron job');
  try {
    const now = new Date();
    const activeNfts = await prisma.nftPurchesHistory.findMany({
      where: { status: 'ACTIVE' },
    });

    for (const nft of activeNfts) {
      console.log(nft);

      const startDate = new Date(nft.startDate);
      const lastDistributionDate = nft.lastDistributionDate
        ? new Date(nft.lastDistributionDate)
        : startDate;

      const endDate = new Date(startDate);
      endDate.setMonth(startDate.getMonth() + nft.duration);

      // Check if the end date has passed
      console.log(now, endDate, 'now, endDate');
      if (now >= endDate) {
        console.log('to inactive');

        // Update the status of the expired NFT to 'INACTIVE'
        await prisma.nftPurchesHistory.update({
          where: { id: nft.id },
          data: { status: 'INACTIVE' },
        });
        continue; // Skip to the next NFT
      }

      // Calculate the time difference in milliseconds
      const diffTime = now.getTime() - lastDistributionDate.getTime();
      // Convert milliseconds to days
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      console.log(diffDays, 'diffDays in');
      if (diffDays >= 30) {
        // Update the user's deposit wallet with the monthly ROI if applicable
        if (nft.monthlyRoi > 0) {
          await prisma.wallet.update({
            where: { userId: nft.userId },
            data: {
              depositWallet: {
                increment: nft.monthlyRoi,
              },
            },
          });

          // Save the monthly ROI history
          await prisma.nftDailyRoiHistory.create({
            data: {
              dailyRoi: nft.monthlyRoi, // Adjust the field name as needed
              userId: nft.userId,
              myNftId: nft.id,
            },
          });
        }

        // Update the last distribution date
        await prisma.nftPurchesHistory.update({
          where: { id: nft.id },
          data: {
            lastDistributionDate: now,
          },
        });

        console.log(`Distributed monthly ROI for NFT ID: ${nft.id}`);
      }
    }
    res.status(200).send('NFT royalty distribution completed.');
  } catch (error) {
    console.error('Error distributing monthly ROI:', error);
    res.status(500).send('Error distributing monthly ROI');
  }
};

export default distributeMonthlyNFTRoi;
