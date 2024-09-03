// import { PrismaClient } from '@prisma/client';

// const prisma = new PrismaClient();

// async function transferWalletData(batchSize: number = 10) {
//   try {
//     let skip = 0;
//     let users = [];

//     do {
//       // Fetch a batch of users
//       users = await prisma.wallet.findMany({
//         take: batchSize,
//         skip: skip,
//       });

//       // Update each user in the batch
//       const updates = users.map(user =>
//         prisma.wallet.update({
//           where: { id: user.id },
//           data: {
//             newIcoWallet: { increment: user.icoWallet || 0 }, // Increment by icoWallet value
//             icoWallet: { decrement: user.icoWallet || 0 }, // Decrement by icoWallet value
//           },
//         }),
//       );

//       await Promise.all(updates);

//       // Increment the skip to process the next batch
//       skip += batchSize;

//       console.log(`Processed ${skip} users`);
//     } while (users.length > 0);

//     console.log('Wallet data transferred successfully for all users.');
//   } catch (error) {
//     console.error('Error transferring wallet data:', error);
//   } finally {
//     await prisma.$disconnect();
//   }
// }

// transferWalletData();
