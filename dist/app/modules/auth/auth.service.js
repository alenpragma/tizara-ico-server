"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || function (mod) {
    if (mod && mod.__esModule) return mod;
    var result = {};
    if (mod != null) for (var k in mod) if (k !== "default" && Object.prototype.hasOwnProperty.call(mod, k)) __createBinding(result, mod, k);
    __setModuleDefault(result, mod);
    return result;
};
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
exports.Services = void 0;
const bcryptjs_1 = __importStar(require("bcryptjs"));
const http_status_1 = __importDefault(require("http-status"));
const config_1 = __importDefault(require("../../../config"));
const ApiError_1 = __importDefault(require("../../../errors/ApiError"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const auth_utils_1 = require("./auth.utils");
const create = (data) => __awaiter(void 0, void 0, void 0, function* () {
    console.log('hello world 1');
    const existingUser = yield prisma_1.default.user.findFirst({
        where: { email: data.email },
    });
    if (existingUser) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Email already taken');
    }
    const userReffer = yield prisma_1.default.user.findFirst({
        where: { myReferralCode: data.referralCode },
    });
    if (data.referralCode && !userReffer) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid Refer Code');
    }
    // Encrypt the password
    const salt = bcryptjs_1.default.genSaltSync(10);
    data.password = bcryptjs_1.default.hashSync(data.password, salt);
    // Generate unique referral code
    data.myReferralCode = yield generateUniqueReferralCode();
    // Fetch RCM bonus settings
    const rcm = yield prisma_1.default.rcmSetting.findFirst({
        select: { freeSignUpBonus: true },
    });
    if (!rcm) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Something went wrong with RCM settings');
    }
    if (!data.referralCode) {
        data.referralCode = 'admin$';
    }
    // 1. create user
    // 2. create wallet
    // 4  reffer count
    // 3  add bonus on tizara wallet
    // 5 save history
    // 6 create token and send to user
    // Create user and wallet
    const user = yield prisma_1.default.$transaction((prisma) => __awaiter(void 0, void 0, void 0, function* () {
        // 1. create wallet
        const createdUser = yield prisma.user.create({ data });
        // 2. create wallet
        yield prisma.wallet.create({
            data: {
                nativeWallet: rcm.freeSignUpBonus,
                depositWallet: 0,
                icoWallet: 0,
                stakeWallet: 0,
                userId: createdUser.id,
            },
        });
        return createdUser;
    }));
    // Update referrer wallet and referral count if applicable
    if (userReffer) {
        yield (0, auth_utils_1.updateReferrerWalletAndCount)(user, userReffer);
    }
    // Record sign up bonus history
    yield prisma_1.default.transactionHistory.create({
        data: {
            amount: rcm.freeSignUpBonus,
            bonusFrom: 'free signup',
            charge: 0,
            userId: user.id,
        },
    });
    // Issue token to user
    const payloadData = {
        id: user.id,
        email: user.email,
        role: user.role,
    };
    const token = (0, auth_utils_1.createToken)(payloadData, config_1.default.secret, '365d');
    console.log('hello world 2');
    return { token };
});
const generateUniqueReferralCode = () => __awaiter(void 0, void 0, void 0, function* () {
    let newCode;
    let existingCode;
    do {
        newCode = (0, auth_utils_1.generateUniqueCode)();
        existingCode = yield prisma_1.default.user.findUnique({
            where: { myReferralCode: newCode },
        });
    } while (existingCode);
    return newCode;
});
// register end
const userLogin = (data) => __awaiter(void 0, void 0, void 0, function* () {
    //   * Find user with email
    const findUser = yield prisma_1.default.user.findUnique({
        where: {
            email: data.email,
        },
    });
    if (!findUser) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'User Not Found');
    }
    if (findUser.role !== 'USER') {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Access denied: admin does not have permision');
    }
    if (findUser) {
        if (!bcryptjs_1.default.compareSync(data.password, findUser.password)) {
            throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid Credentials');
        }
        // * Issue token to user
        const payloadData = {
            id: findUser.id,
            email: findUser.email,
            role: findUser.role,
        };
        const token = (0, auth_utils_1.createToken)(payloadData, config_1.default.secret, config_1.default.secret_expires_in);
        return {
            token,
        };
    }
});
const AdminUserLogin = (data) => __awaiter(void 0, void 0, void 0, function* () {
    // console.log(data);
    //   * Find user with email
    const findUser = yield prisma_1.default.user.findUnique({
        where: {
            email: data.email,
        },
    });
    if (!findUser) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'User Not Found');
    }
    if (findUser.role !== 'ADMIN') {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Access denied: User does not have permision');
    }
    if (findUser) {
        if (!bcryptjs_1.default.compareSync(data.password, findUser.password)) {
            throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid Credentials');
        }
        // * Issue token to user
        const payloadData = {
            id: findUser.id,
            email: findUser.email,
            role: findUser.role,
        };
        const token = (0, auth_utils_1.createToken)(payloadData, config_1.default.secret, config_1.default.secret_expires_in);
        return {
            token,
        };
    }
});
const changePassword = (userData, payload) => __awaiter(void 0, void 0, void 0, function* () {
    // Ensure userId is defined
    if (!userData.id) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'token is required.');
    }
    // Checking if the user exists
    const user = yield prisma_1.default.user.findFirst({
        where: { id: userData.id },
    });
    if (!user) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, 'This user is not found!');
    }
    // Validate the old password
    const isPasswordValid = yield (0, bcryptjs_1.compare)(payload.oldPassword, user.password);
    if (!isPasswordValid) {
        throw new ApiError_1.default(http_status_1.default.UNAUTHORIZED, 'Old password is incorrect!');
    }
    // Hash the new password
    const newHashedPassword = yield (0, bcryptjs_1.hash)(payload.newPassword, Number(config_1.default.bycrypt_salt_rounds));
    const data = {
        password: newHashedPassword,
    };
    console.log(data);
    yield prisma_1.default.user.update({
        where: { id: userData.id },
        data,
    });
    return null;
});
const forgetPassword = (userEmail) => __awaiter(void 0, void 0, void 0, function* () {
    // checking if the user is exist
    const user = yield prisma_1.default.user.findFirst({
        where: {
            email: userEmail.email,
        },
    });
    if (!user) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, 'This user is not found !');
    }
    const jwtPayload = {
        id: user.id,
        role: user.role,
        email: user.email,
    };
    const resetToken = (0, auth_utils_1.createToken)(jwtPayload, config_1.default.secret, '10m');
    console.log(resetToken);
    const resetUILink = `${config_1.default.reset_pass_ui_link}?id=${user.id}&token=${resetToken} `;
    // sendEmail(user.email, resetUILink);
    console.log(resetUILink);
});
const getDataById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.user.findUnique({
        where: { id },
    });
    return result;
});
const updateDataById = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.user.update({
        where: {
            id,
        },
        data: payload,
    });
    return result;
});
const deleteDataById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.user.delete({
        where: {
            id,
        },
    });
    return result;
});
exports.Services = {
    create,
    userLogin,
    AdminUserLogin,
    changePassword,
    forgetPassword,
    getDataById,
    updateDataById,
    deleteDataById,
};
