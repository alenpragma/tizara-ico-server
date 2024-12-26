import { logger } from '../../shared/logger';
import prisma from '../../shared/prisma';

const nftBonsuProfitBounty = async () => {
  console.log('nft Bonus ProfitBounty corn start');

  try {
    const allNftBonuses = await prisma.nftDailyRoiHistory.findMany({
      where: { bountyStatus: true },
      include: {
        user: {
          select: {
            id: true,
          },
        },
      },
    });
    const profitBountyBonus =
      await prisma.nFTProfitBountyBonusLevel.findFirst();
    // console.log(profitBountyBonus, 'profitBountyBonus');

    if (!profitBountyBonus) {
      logger.info('nft profit Bounty Bonus settings not found');
    }
    for (const bonus of allNftBonuses) {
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
      // console.log(referredUsers, '10 users');

      // Calculate and distribute bonuses
      // const profitBountyBonus = [15, 5, 4, 3, 2, 1];
      const profitBountyBonusLevel = [
        profitBountyBonus?.levelOne,
        profitBountyBonus?.levelTwo,
        profitBountyBonus?.levelThree,
        profitBountyBonus?.levelFour,
        profitBountyBonus?.levelFive,
        profitBountyBonus?.levelSix,

        profitBountyBonus?.levelSeven,
        profitBountyBonus?.levelEight,
        profitBountyBonus?.levelNine,
        profitBountyBonus?.levelTen,
      ];

      const bonusPromises = referredUsers.map(async (referredUser, index) => {
        const bonusAmount =
          (bonus.dailyRoi / 100) * (profitBountyBonusLevel[index] ?? 0); // Assuming dailyRoy is the base bonus amount
        // const bonusAmount = bonus.dailyRoy + bonusLevels[index];

        const userId = referredUser.id;

        return Promise.all([
          prisma.wallet.update({
            where: { userId: userId },
            data: { nftWallet: { increment: Number(bonusAmount.toFixed(2)) } },
          }),

          // Save profit history
          prisma.nftProfitBountyHistory.create({
            data: {
              userId: userId,
              profit: Number(bonusAmount.toFixed(2)),
              level: (index + 1).toString(),
              nftDailyRoiHistoryId: bonus.id,
            },
          }),
        ]);
      });

      await Promise.all(bonusPromises);

      // Update the daily bonus status to false
      await prisma.nftDailyRoiHistory.update({
        where: { id: bonus.id },
        data: { bountyStatus: false },
      });
    }
    logger.info('Nft Profit bounty distribution completed.');
  } catch (error) {
    logger.error('Error distributing Nft Profit bounty', error);
  }
};

export default nftBonsuProfitBounty;
