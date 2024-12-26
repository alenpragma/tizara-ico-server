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
