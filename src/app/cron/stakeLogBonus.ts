import { errorlogger, logger } from '../../shared/logger';
import prisma from '../../shared/prisma';

// Function to calculate daily royalty and update wallets
const distributeDailyStakeLogBonus = async () => {
  logger.info('Start Stake logs corn daily bonus');
  try {
    const now = new Date();

    // console.log('start', now.toLocaleString());
    // Fetch all active user stakes
    const activeStakes = await prisma.userStakeLogs.findMany({
      where: { status: 'ACTIVE' },
    });

    for (const stake of activeStakes) {
      // console.log(stake, 'user stake');

      const startDate = new Date(stake.createdAt);
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + parseInt(stake.duration, 10));

      // Check if the end date has passed
      if (now >= endDate) {
        // Update the status of the expired stake to 'INACTIVE'
        await prisma.userStakeLogs.update({
          where: { id: stake.id },
          data: { status: 'INACTIVE' },
        });
        await prisma.wallet.update({
          where: {
            userId: stake.userId,
          },
          data: {
            nativeWallet: {
              increment: stake.stakeAmount,
            },
            stakeWallet: {
              decrement: stake.stakeAmount,
            },
          },
        });
      } else {
        await prisma.wallet.update({
          where: { userId: stake.userId },
          data: {
            icoWallet: {
              increment: stake.dailyRoy,
            },
          },
        });

        await prisma.dailyStakeLogsBonus.create({
          data: {
            dailyRoy: stake.dailyRoy,
            userId: stake.userId,
            userStakeId: stake.id,
            status: true,
          },
        });
      }
    }
  } catch (error) {
    errorlogger.error('Error distributing daily stake logs bonus:', error);
  }
  logger.info('Complete Stake logs corn daily bonus provide');
};

export default distributeDailyStakeLogBonus;
