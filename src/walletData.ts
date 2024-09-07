// import { PrismaClient } from '@prisma/client';

// const prisma = new PrismaClient();

// async function transferWalletData(batchSize: number = 1000) {
//   try {
//     let skip = 0;
//     let hasMore = true;

//     while (hasMore) {
//       // Fetch a batch of users with necessary fields
//       const users = await prisma.wallet.findMany({
//         select: {
//           id: true,
//           icoWallet: true,
//         },
//         take: batchSize,
//         skip: skip,
//       });

//       if (users.length === 0) {
//         hasMore = false;
//         break;
//       }

//       // Process updates sequentially to avoid connection pool issues
//       for (const user of users) {
//         await prisma.wallet.update({
//           where: { id: user.id },
//           data: {
//             newIcoWallet: { increment: user.icoWallet || 0 },
//             icoWallet: { decrement: user.icoWallet || 0 },
//           },
//         });
//       }

//       skip += batchSize;

//       console.log(`Processed ${skip} users`);
//     }

//     console.log('Wallet data transferred successfully for all users.');
//   } catch (error) {
//     console.error('Error transferring wallet data:', error);
//   } finally {
//     await prisma.$disconnect();
//   }
// }

// // transferWalletData();

// import { PrismaClient } from '@prisma/client';

// const prisma = new PrismaClient();

// async function updateIcoWallet(batchSize: number = 1000) {
//   try {
//     let skip = 10000;
//     let hasMore = true;

//     while (hasMore) {
//       // Fetch a batch of users with the icoWallet field
//       const users = await prisma.wallet.findMany({
//         select: {
//           id: true,
//           icoWallet: true,
//         },
//         take: batchSize,
//         skip: skip,
//       });

//       if (users.length === 0) {
//         hasMore = false;
//         break;
//       }

//       // Update each user's icoWallet to 0
//       for (const user of users) {
//         if (user.icoWallet < 0) {
//           await prisma.wallet.update({
//             where: { id: user.id },
//             data: {
//               icoWallet: 0,
//             },
//           });
//         }
//       }

//       skip += batchSize;

//       console.log(`Processed ${skip} users`);
//     }

//     console.log('IcoWallet updated to 0 for all users.');
//   } catch (error) {
//     console.error('Error updating icoWallet:', error);
//   } finally {
//     await prisma.$disconnect();
//   }
// }

// updateIcoWallet();
