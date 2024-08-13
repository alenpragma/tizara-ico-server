import { Request, Response } from 'express';
import { errorlogger, logger } from '../../shared/logger';
import prisma from '../../shared/prisma';

const distributeMonthlyNFTRoi = async (req: Request, res: Response) => {
  logger.info('Start cron job');
  try {
    const now = new Date();
    // Simulate the current date to be 2 months after the start date for testing
    // const now = new Date('2024-09-13T04:45:16.580Z'); // Adjust as needed

    const activeNfts = await prisma.nftPurchesHistory.findMany({
      where: { status: 'ACTIVE' },
    });

    for (const nft of activeNfts) {
      // console.log(nft);

      const startDate = new Date(nft.startDate);
      const lastDistributionDate = nft.lastDistributionDate
        ? new Date(nft.lastDistributionDate)
        : startDate;

      const endDate = new Date(startDate);
      endDate.setMonth(startDate.getMonth() + nft.duration);

      // If the duration has expired, deactivate the NFT
      if (now >= endDate) {
        console.log('Deactivating expired NFT');
        await prisma.nftPurchesHistory.update({
          where: { id: nft.id },
          data: { status: 'INACTIVE' },
        });
        continue;
      }

      // Calculate the number of days since the last distribution
      const diffTime = now.getTime() - lastDistributionDate.getTime();
      const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));

      console.log(diffDays, 'days since last distribution');
      if (diffDays >= 30 && nft.monthlyRoi > 0) {
        try {
          // Update the user's deposit wallet and create an ROI history entry
          await prisma.$transaction([
            prisma.wallet.update({
              where: { userId: nft.userId },
              data: {
                depositWallet: {
                  increment: parseFloat(nft.monthlyRoi.toFixed(2)),
                },
              },
            }),
            prisma.nftDailyRoiHistory.create({
              data: {
                dailyRoi: nft.monthlyRoi, // Adjust the field name as needed
                userId: nft.userId,
                myNftId: nft.id,
              },
            }),
            prisma.nftPurchesHistory.update({
              where: { id: nft.id },
              data: {
                lastDistributionDate: now,
              },
            }),
          ]);

          logger.info(`Distributed monthly ROI for NFT ID: ${nft.id}`);
        } catch (error) {
          errorlogger.info(`Error processing NFT ID: ${nft.id}`, error);
        }
      }
    }

    res.status(200).send('NFT royalty distribution completed.');
  } catch (error) {
    console.error('Error distributing monthly ROI:', error);
    res.status(500).send('Error distributing monthly ROI');
  }
};

export default distributeMonthlyNFTRoi;
