import prisma from '../../shared/prisma';

// Function to calculate daily royalty and update wallets
const distributeDailyRoyalty = async () => {
  console.log('start corn');

  try {
    const now = new Date();
    console.log('start', now.toLocaleString());
    // Fetch all active user stakes
    const activeStakes = await prisma.userStake.findMany({
      where: { status: 'ACTIVE' },
    });

    for (const stake of activeStakes) {
 
      const startDate = new Date(stake.createdAt);
      const endDate = new Date(startDate);
      endDate.setDate(startDate.getDate() + parseInt(stake.duration, 10));

      // Check if the end date has passed
      if (now >= endDate) {
        // Update the status of the expired stake to 'INACTIVE'
        const updateToInactive = await prisma.userStake.update({
          where: { id: stake.id },
          data: { status: 'INACTIVE' },
        });
        const upWallet = await prisma.wallet.update({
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
        console.log(`Stake ${stake.id} updated to INACTIVE`, updateToInactive);
      }

      const upWallet = await prisma.wallet.update({
        where: { userId: stake.userId },
        data: {
          nativeWallet: {
            increment: stake.dailyRoy,
          },
        },
      });

      const royHistory = await prisma.dailyBonus.create({
        data: {
          dailyRoy: stake.dailyRoy,
          userId: stake.userId,
          userStakeId: stake.id,
        },
      });
      console.log(royHistory, 'royHistory ');
    }
  } catch (error) {
    console.error('Error distributing daily royalty:', error);
  }
};

export default distributeDailyRoyalty;
