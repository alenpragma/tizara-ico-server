import { Request, Response } from 'express';
import prisma from '../../shared/prisma';

const profitBounty = async (req: Request, res: Response) => {
  console.log('Start profit bounty cron');
  try {
    const allBonuses = await prisma.dailyBonus.findMany({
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

    for (const bonus of allBonuses) {
      const referredUsers: any[] = [];
      let currentUserId = bonus.user.id;

      // Find up to 6 levels of referred users
      for (let level = 0; level < 6; level++) {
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
      console.log(referredUsers, '6 users');

      // Calculate and distribute bonuses
      const bonusLevels = [15, 5, 4, 3, 2, 1];
      const bonusPromises = referredUsers.map(async (referredUser, index) => {
        // const bonusAmount = bonus.dailyRoy * (bonusLevels[index] / 100); // Assuming dailyRoy is the base bonus amount
        const bonusAmount = bonus.dailyRoy + bonusLevels[index];

        const userId = referredUser.id;

        return Promise.all([
          prisma.wallet.update({
            where: { userId: userId },
            data: { icoWallet: { increment: bonusAmount } },
          }),
          console.log(
            userId,
            bonusAmount,
            index + 1,
            bonus.id,
            'bonus history',
          ),

          // Save profit history
          // prisma.profitHistory.create({
          //   data: {
          // userId: userId,
          // amount: bonusAmount,
          // level: index + 1,
          // bonusId: bonus.id,
          //   },
          // }),
        ]);
      });

      await Promise.all(bonusPromises);

      // Update the daily bonus status to false
      await prisma.dailyBonus.update({
        where: { id: bonus.id },
        data: { status: false },
      });
    }
    console.log('end profit bounty cron');
    res.status(200).send('Profit bounty distribution completed.');
  } catch (error) {
    console.error('Error distributing Profit bounty:', error);
    res.status(500).send('Error distributing Profit bounty');
  }
};

export default profitBounty;
