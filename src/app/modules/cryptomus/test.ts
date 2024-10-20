// import { endOfMonth, startOfMonth, subMonths } from 'date-fns';
// import prisma from '../../../shared/prisma';

// const getAllTeamDeposits = async (user: any): Promise<any> => {
//   const now = new Date();

//   // Last month range
//   const lastMonthStart = startOfMonth(subMonths(now, 1));
//   const lastMonthEnd = endOfMonth(subMonths(now, 1));

//   // Previous month range (2 months ago)
//   const prevMonthStart = startOfMonth(subMonths(now, 2));
//   const prevMonthEnd = endOfMonth(subMonths(now, 2));

//   // Current month range
//   const currentMonthStart = startOfMonth(now);
//   const currentMonthEnd = endOfMonth(now);

//   const rootUser = await prisma.user.findUnique({
//     where: { id: user.id },
//     select: {
//       name: true,
//       email: true,
//       referralCode: true,
//       myReferralCode: true,
//       referralCount: true,
//       payment: {
//         select: {
//           payAmountNum: true,
//         },
//       },
//     },
//   });

//   // Recursive function to fetch referrals
//   async function fetchReferrals(user) {
//     const referrals = await prisma.user.findMany({
//       where: { referralCode: user.myReferralCode },
//       select: {
//         name: true,
//         email: true,
//         referralCode: true,
//         myReferralCode: true,
//         referralCount: true,
//         payment: {
//           select: {
//             payAmountNum: true,
//             createdAt: true,
//           },
//         },
//         // Count for the current month
//         currentMonthPaymentCount: {
//           count: true,
//           where: {
//             payment: {
//               createdAt: {
//                 gte: currentMonthStart,
//                 lte: currentMonthEnd,
//               },
//             },
//           },
//         },
//       },
//     });

//     for (const referral of referrals) {
//       referral.referrals = await fetchReferrals(referral);
//     }

//     return referrals;
//   }

//   // Build the tree
//   rootUser.referrals = await fetchReferrals(rootUser);
//   return rootUser;
// };

// const getAllTeamDeposits = async (user: any): Promise<any> => {
//   const now = new Date();

//   // Date ranges for the current month and last month
//   const currentMonthStart = startOfMonth(now);
//   const currentMonthEnd = endOfMonth(now);
//   const lastMonthStart = startOfMonth(subMonths(now, 1));
//   const lastMonthEnd = endOfMonth(subMonths(now, 1));

//   let currentMonthPaymentSumTotal = 0;
//   let lastMonthPaymentSumTotal = 0;

//   // Fetch the root user and their referrals
//   const rootUser = await prisma.user.findUnique({
//     where: { id: user.id },
//     select: {
//       id: true,
//       name: true,
//       email: true,
//       referralCode: true,
//       myReferralCode: true,
//       referralCount: true,
//       payment: {
//         select: {
//           payAmountNum: true,
//           createdAt: true,
//         },
//       },
//     },
//   });

//   // Recursive function to fetch referrals
//   async function fetchReferrals(user) {
//     const referrals = await prisma.user.findMany({
//       where: { referralCode: user.myReferralCode },
//       select: {
//         id: true,
//         name: true,
//         email: true,
//         referralCode: true,
//         myReferralCode: true,
//         referralCount: true,
//         payment: {
//           where: {
//             status: 'APPROVE', // Only fetch payments with status "APPROVE"
//           },
//           select: {
//             id: true,
//             payAmountNum: true,
//             status: true,
//             createdAt: true,
//           },
//         },
//       },
//     });

//     // Calculate payment sums for current and last months for each referral
//     for (const referral of referrals) {
//       // Sum of payments for the current month
//       const currentMonthPayments = await prisma.payment.aggregate({
//         _sum: {
//           payAmountNum: true,
//         },
//         where: {
//           userId: referral.id,
//           status: 'APPROVE', // Only fetch payments with status "APPROVE"

//           createdAt: {
//             gte: currentMonthStart,
//             lte: currentMonthEnd,
//           },
//         },
//       });

//       // Sum of payments for the last month
//       const lastMonthPayments = await prisma.payment.aggregate({
//         _sum: {
//           payAmountNum: true,
//         },
//         where: {
//           userId: referral.id,
//           status: 'APPROVE',
//           createdAt: {
//             gte: lastMonthStart,
//             lte: lastMonthEnd,
//           },
//         },
//       });
//       referral.currentMonthPaymentSum =
//         currentMonthPayments._sum.payAmountNum || 0;

//       referral.lastMonthPaymentSum = lastMonthPayments._sum.payAmountNum || 0;

//       //
//       // current month total sum
//       currentMonthPaymentSumTotal =
//         currentMonthPaymentSumTotal +
//           currentMonthPayments?._sum?.payAmountNum || 0;

//       lastMonthPaymentSumTotal =
//         lastMonthPaymentSumTotal + lastMonthPayments?._sum?.payAmountNum || 0;

//       //

//       // Recursively fetch referrals for each referral
//       referral.referrals = await fetchReferrals(referral);
//     }
//     console.log(currentMonthPaymentSumTotal, 'currentMonthPaymentSumTotal');
//     console.log(lastMonthPaymentSumTotal, 'lastMonthPaymentSumTotal');

//     return referrals;
//   }

//   // Build the tree of referrals
//   rootUser.referrals = await fetchReferrals(rootUser);

//   return {
//     teamDeposit: {
//       currentMonthPaymentSumTotal,
//       lastMonthPaymentSumTotal,
//     },
//     user: rootUser,
//   };
// };
