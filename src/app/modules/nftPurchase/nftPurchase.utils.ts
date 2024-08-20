export const distributedNFTLevelBonus = async (
  transactionClient: any,
  findUser: any,
  nftBonusLevelSettings: any,
  nft: any,
) => {
  // console.log(findUser, nftBonusLevelSettings, nft, 'all data');

  // Find up to three levels of referred users  *start
  const referredUsers: any = [];
  let currentUserId = findUser.id;

  // Loop to find up to six levels of referred users.

  for (let level = 0; level < 10; level++) {
    const currentUser = await transactionClient.user.findUnique({
      where: { id: currentUserId },
      select: {
        id: true,
        referralCode: true,
        myReferralCode: true,
        wallet: true,
      },
    });

    if (!currentUser || !currentUser.referralCode) break;

    const referredUser = await transactionClient.user.findUnique({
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

  // Find up to 6 levels of referred users  *end
  // console.log(referredUsers, 'referredUsers');

  // Calculate and distribute bonuses
  const bonusLevels = [
    nftBonusLevelSettings?.levelOne,
    nftBonusLevelSettings?.levelTwo,
    nftBonusLevelSettings?.levelThree,
    nftBonusLevelSettings?.levelFour,
    nftBonusLevelSettings?.levelFive,
    nftBonusLevelSettings?.levelSix,

    nftBonusLevelSettings?.levelSeven,
    nftBonusLevelSettings?.levelEight,
    nftBonusLevelSettings?.levelNine,
    nftBonusLevelSettings?.levelTen,
  ];

  const bonusPromises = referredUsers.map((referredUser: any, index: any) => {
    // console.log(nft.price, 'nft.price');

    const bonusAmount = (nft.price / 100) * bonusLevels[index];
    // console.log(bonusAmount, index + 1, 'bonusAmount');

    const userId = referredUser.id;

    return Promise.all([
      // update native wallet
      transactionClient.wallet.update({
        where: { userId: userId },
        data: { depositWallet: { increment: bonusAmount } },
      }),

      transactionClient.nftPurchaseLevelBonusHistory.create({
        data: {
          bonusAmount: bonusAmount,
          email: findUser.email,
          level: (index + 1).toString(),
          userId: userId,
        },
      }),
    ]);
  });

  await Promise.all(bonusPromises);
};
