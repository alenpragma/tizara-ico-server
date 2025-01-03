// import prisma from '../../shared/prisma';

// function delay(ms: number) {
//   return new Promise(resolve => setTimeout(resolve, ms));
// }

// async function transferNewIcoToNativeWallet() {
//   try {
//     const BATCH_SIZE = 1000; // Increase the batch size for efficiency
//     let lastWalletId: string | null = null;

//     while (true) {
//       // Fetch a batch of wallets using a cursor
//       const wallets = await prisma.wallet.findMany({
//         take: BATCH_SIZE,
//         skip: lastWalletId ? 1 : 0, // Skip the current cursor
//         cursor: lastWalletId ? { id: lastWalletId } : undefined,
//       });

//       if (wallets.length === 0) break; // No more records to process

//       // Perform updates in a transaction for the current batch
//       await prisma.$transaction(
//         wallets.map(wallet => {
//           return prisma.wallet.update({
//             where: { id: wallet.id },
//             data: {
//               nativeWallet: 0,
//               newIcoWallet: wallet.newIcoWallet + wallet.nativeWallet,
//             },
//           });
//         }),
//       );

//       lastWalletId = wallets[wallets.length - 1]?.id; // Update the cursor to the last wallet ID
//       console.log(`Processed ${wallets.length} wallets in this batch.`);

//       // Throttle the queries to prevent overwhelming the database
//       await delay(200); // Adjust delay (in milliseconds) as needed
//     }

//     console.log('Transfer completed!');
//   } catch (error) {
//     console.error('Error during transfer:', error);
//     throw error;
//   }
// }

// export default transferNewIcoToNativeWallet;

// import { endOfDay, startOfDay, subDays } from 'date-fns';
// import { errorlogger, logger } from '../../shared/logger';
// import prisma from '../../shared/prisma';
// import { getUplineUsers } from './utils/getUplineUsers';

// export const handleRankOneTwoTest2 = async (): Promise<{
//   message: string;
// }> => {
//   logger.info('RANK 1-2 Cron:  Start stake count cron');

//   const yesterday = subDays(new Date(), 1);
//   const startOfYesterday = startOfDay(yesterday);
//   const endOfYesterday = endOfDay(yesterday);

//   const lastDayStakes = await prisma.userStakeLogs.findMany({
//     where: {
//       createdAt: {
//         gte: startOfYesterday,
//         lte: endOfYesterday,
//       },
//     },
//     include: {
//       user: {
//         select: {
//           id: true,
//           myReferralCode: true,
//           referralCode: true,
//           email: true,
//         },
//       },
//     },
//   });

//   if (lastDayStakes.length === 0) {
//     logger.info('No stakes found for the last day.');
//     return { message: 'No stakes found for the last day.' };
//   }

//   await Promise.all(
//     lastDayStakes.map(async stake => {
//       try {
//         await teamStakeCount(stake.user);
//       } catch (error) {
//         errorlogger.error(
//           `Error processing stake for user ${stake.user.email}: ${error}`,
//         );
//       }
//     }),
//   );

//   logger.info('RANK 1-2 Cron: Stake count cron completed.');
//   return { message: 'Stake count cron completed successfully.' };
// };

// // Main function to calculate team stake count for user X and their upline users
// const teamStakeCount = async (user: any): Promise<void> => {
//   const findUser = await prisma.user.findUnique({
//     where: { id: user.id },
//     select: {
//       id: true,
//       referralCode: true,
//       myReferralCode: true,
//       rank: true,
//     },
//   });

//   if (!findUser) {
//     errorlogger.error('User not found');
//     return;
//   }

//   const uplineUserIds = await getUplineUsers(findUser.referralCode);

//   await Promise.all(
//     uplineUserIds.map(async uplineUserId => {
//       try {
//         await calculateEveryTeamStake(uplineUserId);
//       } catch (error) {
//         errorlogger.error(
//           `Error calculating team stake for upline user ${uplineUserId}: ${error}`,
//         );
//       }
//     }),
//   );
// };

// // Function to calculate the total stake for each team and assign ranks
// const calculateEveryTeamStake = async (leaderId: string): Promise<void> => {
//   const leader = await prisma.user.findUnique({
//     where: { id: leaderId },
//     select: { id: true, email: true, myReferralCode: true, rank: true },
//   });

//   if (!leader) {
//     throw new Error('Leader not found');
//   }

//   const directReferrals = await prisma.user.findMany({
//     where: { referralCode: leader.myReferralCode },
//     select: { id: true, myReferralCode: true, email: true },
//   });

//   const teamStakePromises = directReferrals.map(async referral => {
//     const downlineIds = await getDownlineUsers(referral.myReferralCode);
//     downlineIds.push(referral.id);

//     const teamStakeAmount = await countTeamTotalStake(downlineIds);

//     return { referralId: referral.id, stakeAmount: teamStakeAmount };
//   });

//   const teamStakeAmounts = await Promise.all(teamStakePromises);

//   const maxStakedTeam = teamStakeAmounts.reduce(
//     (max: any, team) => {
//       return team.stakeAmount > max.stakeAmount ? team : max;
//     },
//     { referralId: null, stakeAmount: 0 },
//   );

//   const totalOtherStakes = teamStakeAmounts
//     .filter(team => team.referralId !== maxStakedTeam.referralId)
//     .reduce((sum, team) => sum + team.stakeAmount, 0);

//   console.log(
//     leader.email,
//     'Max Team :',
//     maxStakedTeam.stakeAmount,
//     'others team',
//     totalOtherStakes,
//   );
// };

// // Optimized recursive downline calculation
// const getDownlineUsers = async (
//   myReferralCode: string,
//   downlineIds: string[] = [],
// ): Promise<string[]> => {
//   const directReferrals = await prisma.user.findMany({
//     where: { referralCode: myReferralCode },
//     select: { id: true, myReferralCode: true },
//   });

//   if (directReferrals.length === 0) {
//     return downlineIds;
//   }

//   directReferrals.forEach(referral => downlineIds.push(referral.id));

//   await Promise.all(
//     directReferrals.map(async referral => {
//       await getDownlineUsers(referral.myReferralCode, downlineIds);
//     }),
//   );

//   return downlineIds;
// };

// const countTeamTotalStake = async (downlineIds: string[]): Promise<number> => {
//   const teamStake = await prisma.userStakeLogs.aggregate({
//     where: { userId: { in: downlineIds } },
//     _sum: { stakeAmount: true },
//   });

//   return teamStake._sum.stakeAmount || 0;
// };
