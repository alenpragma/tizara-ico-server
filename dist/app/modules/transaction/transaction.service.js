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
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const createRooms = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.rcmSetting.create({
        data,
    });
    return result;
});
const getAllFromDB = (email) => __awaiter(void 0, void 0, void 0, function* () {
    const userId = yield prisma_1.default.user.findUnique({
        where: {
            email: email,
        },
    });
    console.log(email, userId);
    const result = yield prisma_1.default.transactionHistory.findMany({
        where: {
            userId: userId === null || userId === void 0 ? void 0 : userId.id,
        },
    });
    return result;
});
const getAllFromDBForAdmin = () => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.transactionHistory.findMany({
        include: {
            user: {
                select: {
                    email: true,
                    name: true,
                },
            },
        },
    });
    return result;
});
const updateRoomById = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.rcmSetting.update({
        where: {
            id,
        },
        data: payload,
    });
    return result;
});
exports.Services = {
    createRooms,
    getAllFromDB,
    getAllFromDBForAdmin,
    updateRoomById,
};
