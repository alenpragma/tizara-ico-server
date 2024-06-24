"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateReferrerWalletAndCount = exports.generateUniqueReferralCode = exports.createToken = exports.generateUniqueCode = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
function generateUniqueCode() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 7; i++) {
        code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return code;
}
exports.generateUniqueCode = generateUniqueCode;
const createToken = (payloadData, secret, expiresIn) => {
    const token = jsonwebtoken_1.default.sign(payloadData, secret, {
        expiresIn,
    });
    return token;
};
exports.createToken = createToken;
const generateUniqueReferralCode = () => __awaiter(void 0, void 0, void 0, function* () {
    let newCode;
    let existingCode;
    do {
        newCode = generateUniqueCode();
        existingCode = yield prisma_1.default.user.findUnique({
            where: { myReferralCode: newCode },
        });
    } while (existingCode);
    return newCode;
});
exports.generateUniqueReferralCode = generateUniqueReferralCode;
// export const createToken = (payloadData: jwtpaylode, secret: Secret,
//   expiresIn: string, ) => {
//   const token = jwt.sign(payloadData, secret, {
//     expiresIn: '365d',
//   });
//   return token;
// };
const updateReferrerWalletAndCount = (user, // newly created user
userReffer) => __awaiter(void 0, void 0, void 0, function* () {
    // 1. get 3 level users
    // 2, send bonus to native wallet
    // 3. save history for user
    // start day
    // userReffer from reffer code is give user
    // 1. find all avobe the user using myReferralCode in my reffercode
    // const contuser = await prisma.user.update({
    //   where: { id: userReffer.id },
    //   data: { referralCount: { increment: 1 } },
    // });
    // console.log(contuser, 'contuser');
    console.log(userReffer.referralCode, '111');
    const referringUsers = [];
    let currentReferralCodeS = userReffer.myReferralCode;
    // Loop to find all referring users
    // eslint-disable-next-line no-constant-condition
    while (true) {
        const referringUser = yield prisma_1.default.user.findFirst({
            where: { myReferralCode: currentReferralCodeS },
            select: {
                id: true,
                email: true,
                myReferralCode: true,
                referralCode: true,
                referralCount: true,
                // wallet: {
                //   select: {
                //     id: true,
                //     nativeWallet: true,
                //   },
                // },
            },
        });
        if (referringUser) {
            yield prisma_1.default.user.update({
                where: { id: referringUser.id },
                data: { referralCount: referringUser.referralCount + 1 },
            });
            referringUsers.push(referringUser);
            currentReferralCodeS = referringUser.referralCode;
        }
        else {
            break;
        }
        console.log(referringUser, 'referring user');
    }
    console.log(referringUsers, 'All referring users found');
    // end day
    // 1. get 3 level users
    // Loop to find up to three levels of referred users
    const referredUsers = [];
    let currentReferralCode = userReffer.myReferralCode;
    for (let level = 0; level < 3; level++) {
        const referredUser = yield prisma_1.default.user.findUnique({
            where: { myReferralCode: currentReferralCode },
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
            currentReferralCode = referredUser.referralCode;
        }
        else {
            break;
        }
        // console.log(referredUser, level, 'level');
    }
    // console.log(referredUsers, 'Found 3 users for referral levels');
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
            prisma_1.default.wallet.update({
                where: { userId: userId },
                data: { nativeWallet: { increment: bonusAmount } },
            }),
            prisma_1.default.transactionHistory.create({
                data: {
                    amount: bonusAmount,
                    bonusFrom: user.email,
                    charge: 0,
                    userId: userId,
                },
            }),
        ]);
    });
    yield Promise.all(bonusPromises);
});
exports.updateReferrerWalletAndCount = updateReferrerWalletAndCount;
