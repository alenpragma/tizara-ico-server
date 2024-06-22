/* eslint-disable @typescript-eslint/no-explicit-any */
import { User } from '@prisma/client';
import jwt, { Secret } from 'jsonwebtoken';
import prisma from '../../../shared/prisma';

export function generateUniqueCode() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 7; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
}

type jwtpaylode = {
  id: string;
  email: string;
  role: string;
};

export const createToken = (
  payloadData: jwtpaylode,
  secret: Secret,
  expiresIn: string,
) => {
  const token = jwt.sign(payloadData, secret, {
    expiresIn,
  });
  return token;
};

export const generateUniqueReferralCode = async (): Promise<string> => {
  let newCode: string;
  let existingCode: User | null;

  do {
    newCode = generateUniqueCode();
    existingCode = await prisma.user.findUnique({
      where: { myReferralCode: newCode },
    });
  } while (existingCode);

  return newCode;
};

// export const createToken = (payloadData: jwtpaylode, secret: Secret,
//   expiresIn: string, ) => {
//   const token = jwt.sign(payloadData, secret, {
//     expiresIn: '365d',
//   });
//   return token;
// };

export const updateReferrerWalletAndCount = async (
  user: any, // newly created user
  userReffer: any, // new user's top referrer
): Promise<void> => {
  // 1. get 3 level users
  // 2, send bonus to native wallet
  // 3. save history for user
  console.log('finding level user');

  // start day
  const contuser = await prisma.user.update({
    where: { id: userReffer.id },
    data: { referralCount: { increment: 1 } },
  });
  console.log(contuser, 'contuser');

  // end day

  const referredUsers: any[] = [];
  let currentUserId = userReffer.myReferralCode;

  // 1. get 3 level users
  // Loop to find up to three levels of referred users

  for (let level = 0; level < 3; level++) {
    const referredUser = await prisma.user.findUnique({
      where: { myReferralCode: currentUserId },
      select: {
        id: true,
        email: true,
        referralCode: true,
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
      currentUserId = referredUser.referralCode;
    } else {
      break;
    }
    console.log(referredUser, level, 'level');
  }

  console.log(referredUsers, 'Found 3 users for referral levels');

  const userLevelBonus = {
    levelOne: 400,
    levelTwo: 300,
    levelThree: 200,
  };

  const bonusLevels = [
    userLevelBonus.levelOne,
    userLevelBonus.levelTwo,
    userLevelBonus.levelThree,
  ];

  const bonusPromises = referredUsers.map((referredUser, index) => {
    const bonusAmount = bonusLevels[index];
    const userId = referredUser.id;

    return Promise.all([
      prisma.wallet.update({
        where: { userId: userId },
        data: { nativeWallet: { increment: bonusAmount } },
      }),
      prisma.transactionHistory.create({
        data: {
          amount: bonusAmount,
          bonusFrom: user.email,
          charge: 0,
          userId: userId,
        },
      }),
    ]);
  });

  await Promise.all(bonusPromises);
};
