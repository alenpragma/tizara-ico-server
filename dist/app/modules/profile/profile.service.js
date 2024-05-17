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
exports.Services = void 0;
const http_status_1 = __importDefault(require("http-status"));
const ApiError_1 = __importDefault(require("../../../errors/ApiError"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const getProfile = (email) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.user.findUnique({
        where: { email },
    });
    if (!result) {
        throw new ApiError_1.default(http_status_1.default.NOT_FOUND, 'User Not Found');
    }
    return result;
});
const getMyTeam = (email) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = yield prisma_1.default.user.findUnique({
        where: {
            email: email,
        },
    });
    console.log(userId, 'userid');
    const result = yield prisma_1.default.user.findMany({
        where: {
            referralCode: userId === null || userId === void 0 ? void 0 : userId.myReferralCode,
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            referralCode: true,
            myReferralCode: true,
            profileImage: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    return result;
});
const updateDataById = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.user.update({
        where: {
            id,
        },
        data: {
            name: payload === null || payload === void 0 ? void 0 : payload.name,
            phone: payload === null || payload === void 0 ? void 0 : payload.phone,
            email: payload === null || payload === void 0 ? void 0 : payload.phone,
            profileImage: payload === null || payload === void 0 ? void 0 : payload.profileImage,
            updatedAt: new Date(),
        },
        select: {
            id: true,
            name: true,
            email: true,
            role: true,
            phone: true,
            referralCode: true,
            myReferralCode: true,
            profileImage: true,
            createdAt: true,
            updatedAt: true,
        },
    });
    return result;
});
exports.Services = {
    getProfile,
    updateDataById,
    getMyTeam,
};
