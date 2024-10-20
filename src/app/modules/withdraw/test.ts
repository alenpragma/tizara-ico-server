// const withdrowRequests = async (
//   user: JwtPayload | null,
//   data: IWithdrawData,
// ): Promise<void> => {
//   if (!user) {
//     throw new ApiError(httpStatus.BAD_REQUEST, 'user not provided');
//   }

//   const findUser = await prisma.user.findUnique({
//     where: { id: user.id },
//   });

//   if (user?.status == false) {
//     throw new ApiError(httpStatus.BAD_REQUEST, 'Somthing wrong!');
//   }

//   if (!user || !user.id) {
//     throw new ApiError(httpStatus.BAD_REQUEST, 'User Not Found!');
//   }
//   if (findUser?.isKycVerifyed == false) {
//     throw new ApiError(httpStatus.BAD_REQUEST, 'You are not KYC Verified');
//   }

//   if (!findUser) {
//     throw new ApiError(httpStatus.NOT_FOUND, 'User not found');
//   }

//   const wallet = await prisma.wallet.findUnique({
//     where: { userId: user.id },
//   });

//   if (!wallet) {
//     throw new ApiError(httpStatus.NOT_FOUND, 'Wallet not found');
//   }

//   if (wallet.icoWallet < data.amount) {
//     throw new ApiError(httpStatus.BAD_REQUEST, 'Your balance is low');
//   }
//   const settings = await prisma.withdrawSettings.findFirst();

//   if (
//     !settings ||
//     !settings.minAmount ||
//     !settings.maxAmount ||
//     !settings.fee
//   ) {
//     throw new ApiError(httpStatus.BAD_GATEWAY, 'something wrong');
//   }
//   if (settings.minAmount > data.amount) {
//     throw new ApiError(
//       httpStatus.BAD_REQUEST,
//       `Minimum Bridge ${settings.minAmount} Tizara`,
//     );
//   }

//   if (settings.maxAmount < data.amount) {
//     throw new ApiError(
//       httpStatus.BAD_REQUEST,
//       `Maximum Bridge ${settings.maxAmount} Tizara`,
//     );
//   }

//   if (settings.withdrawStatus == false) {
//     throw new ApiError(
//       httpStatus.BAD_REQUEST,
//       'Bridge is currently off. Will back soon!',
//     );
//   }

//   // Check if the user has exchanged within the cooldown period
//   const lastWithdraw = await prisma.tizaraWithdrowHistory.findFirst({
//     where: {
//       userId: user.id,
//     },
//     orderBy: {
//       createdAt: 'desc',
//     },
//   });

//   if (findUser.email != 'test1@gmail.com') {
//     if (
//       lastWithdraw &&
//       lastWithdraw.createdAt >
//         new Date(
//           Date.now() -
//             settings?.withdrawCooldownPeriodDays * 24 * 60 * 60 * 1000,
//         )
//     ) {
//       throw new ApiError(
//         httpStatus.BAD_REQUEST,
//         `You can only Bridge once every ${settings.withdrawCooldownPeriodDays} days.`,
//       );
//     }
//   }

//   const withdrowData = {
//     to: data.to,
//     from: config.admin_wallet,
//     value: data.amount,
//     sender_private_key: config.wallet_secret_key,
//     contact_address: contact_address,

//     secret_key: config.secret_key,
//     jwt_token: config.jwt_token,
//     domain_name: paymentDomainName,
//   };

//   withdrowData.value -= settings.fee;

//   try {
//     const response = await fetch(
//       'https://web3.blockmaster.info/api/send-usdt-transaction',
//       {
//         method: 'POST',
//         headers: { 'Content-Type': 'application/json' },
//         body: JSON.stringify(withdrowData),
//       },
//     );

//     const resData = await response?.json();

//     if (!resData?.tx_hash) {
//       throw new ApiError(httpStatus.BAD_REQUEST, 'Bridged Request Failed');
//     }

//     if (resData?.tx_hash) {
//       await prisma.wallet.update({
//         where: { id: wallet.id },
//         data: {
//           icoWallet: { decrement: data.amount },
//         },
//       });

//       await prisma.tizaraWithdrowHistory.create({
//         data: {
//           to: data.to,
//           amount: data.amount,
//           from: adminWallet,
//           userId: user.id,
//           hash: resData.tx_hash || ' ',
//           desc: settings.fee.toString(),
//         },
//       });
//     }
//   } catch (error) {
//     throw new ApiError(httpStatus.INTERNAL_SERVER_ERROR, 'An error occurred');
//   }
// };
