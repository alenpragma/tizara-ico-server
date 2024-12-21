import { errorlogger, logger } from '../../shared/logger';
import prisma from '../../shared/prisma';

const stakeLogProfitBounty = async () => {
  logger.info('Start stake bonus profit bounty cron');
  try {
    const allBonuses = await prisma.dailyStakeLogsBonus.findMany({
      where: { status: true },
      include: {
        user: {
          select: {
            id: true,
          },
        },
      },
    });
    console.log(allBonuses);
    // const profitBountyBonus = await prisma.profitBountyBonusLevel.findFirst({});
    // if (!profitBountyBonus) {
    //   logger.info('profitBountyBonusLevel not found');
    // }
    for (const bonus of allBonuses) {
      const referredUsers: any[] = [];
      let currentUserId = bonus.user.id;

      // Find up to 6 levels of referred users
      for (let level = 0; level < 10; level++) {
        const currentUser = await prisma.user.findUnique({
          where: { id: currentUserId },
          select: {
            id: true,
            referralCode: true,
            myReferralCode: true,
            wallet: true,
          },
        });

        if (!currentUser || !currentUser.referralCode) break;

        const referredUser = await prisma.user.findUnique({
          where: { myReferralCode: currentUser.referralCode },
          select: {
            id: true,
            email: true,
            referralCode: true,
            myReferralCode: true,
            wallet: {
              select: {
                id: true,
                nativeWallet: true,
              },
            },
          },
        });

        if (referredUser) {
          referredUsers.push(referredUser);
          currentUserId = referredUser.id;
        } else {
          break;
        }
      }

      // Calculate and distribute bonuses
      const profitBountyBonusLevel = [4, 3, 2, 1, 0.5, 0.5, 0.5, 0.5, 0.5, 0.5];
      // const profitBountyBonusLevel = [
      //   profitBountyBonus?.levelOne,
      //   profitBountyBonus?.levelTwo,
      //   profitBountyBonus?.levelThree,
      //   profitBountyBonus?.levelFour,
      //   profitBountyBonus?.levelFive,
      //   profitBountyBonus?.levelSix,

      //   profitBountyBonus?.levelSeven,
      //   profitBountyBonus?.levelEight,
      //   profitBountyBonus?.levelNine,
      //   profitBountyBonus?.levelTen,
      // ];

      const bonusPromises = referredUsers.map(async (referredUser, index) => {
        const bonusAmount =
          (bonus.dailyRoy / 100) * (profitBountyBonusLevel[index] ?? 0); // Assuming dailyRoy is the base bonus amount
        // const bonusAmount = bonus.dailyRoy + bonusLevels[index];

        const userId = referredUser.id;

        return Promise.all([
          prisma.wallet.update({
            where: { userId: userId },
            data: { icoWallet: { increment: Number(bonusAmount.toFixed(2)) } },
          }),

          // Save profit history
          prisma.stakeLogsBountyHistory.create({
            data: {
              userId: userId,
              profit: Number(bonusAmount.toFixed(2)),
              level: (index + 1).toString(),
              bonusId: bonus.id,
            },
          }),
        ]);
      });

      await Promise.all(bonusPromises);

      // Update the daily bonus status to false
      await prisma.dailyStakeLogsBonus.update({
        where: { id: bonus.id },
        data: { status: false },
      });
    }
    logger.info('stake reword Profit bounty distribution completed.');
  } catch (error) {
    errorlogger.error('Error distributing Profit bounty');
  }
};

export default stakeLogProfitBounty;
