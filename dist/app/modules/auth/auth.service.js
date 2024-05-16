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
var __rest = (this && this.__rest) || function (s, e) {
    var t = {};
    for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
        t[p] = s[p];
    if (s != null && typeof Object.getOwnPropertySymbols === "function")
        for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
            if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
                t[p[i]] = s[p[i]];
        }
    return t;
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.Services = void 0;
const bcryptjs_1 = __importDefault(require("bcryptjs"));
const paginationHelper_1 = require("../../../helpers/paginationHelper");
const http_status_1 = __importDefault(require("http-status"));
const ApiError_1 = __importDefault(require("../../../errors/ApiError"));
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const auth_constants_1 = require("./auth.constants");
const auth_utils_1 = require("./auth.utils");
const create = (data) => __awaiter(void 0, void 0, void 0, function* () {
    const findUser = yield prisma_1.default.user.findFirst({
        where: {
            email: data.email,
        },
    });
    if (findUser) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Email already taken');
    }
    //
    const userReffer = yield prisma_1.default.user.findFirst({
        where: {
            myReferralCode: data.referralCode,
        },
    });
    // console.log(userReffer, 'sponsor');
    if (data.referralCode && !userReffer) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid Refer Code');
    }
    //   * Encrypt the password
    const salt = bcryptjs_1.default.genSaltSync(10);
    data.password = bcryptjs_1.default.hashSync(data.password, salt);
    // unique code genarate
    let newCode;
    let existingCode;
    do {
        newCode = (0, auth_utils_1.generateUniqueCode)();
        existingCode = yield prisma_1.default.user.findUnique({
            where: {
                myReferralCode: newCode,
            },
        });
    } while (existingCode);
    data.myReferralCode = newCode;
    if (!data.referralCode) {
        data.referralCode = 'admin$';
    }
    // find rcm bonous
    const rcm = yield prisma_1.default.rcmSetting.findFirst({
        select: {
            freeSignUpBonus: true,
        },
    });
    if (!rcm) {
        throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Something wrong');
    }
    // validation check end
    // create start
    const user = yield prisma_1.default.user.create({
        data: Object.assign({}, data),
    });
    const wallet = yield prisma_1.default.wallet.create({
        data: {
            nativeWallet: rcm === null || rcm === void 0 ? void 0 : rcm.freeSignUpBonus,
            depositWallet: 0,
            icoWallet: 0,
            stackWallet: 0,
            userId: user.id,
        },
    });
    if (userReffer) {
        const wallets = yield prisma_1.default.wallet.findFirst({
            where: {
                userId: userReffer.id,
            },
        });
        if (wallets) {
            yield prisma_1.default.wallet.update({
                where: {
                    id: wallets.id,
                },
                data: {
                    nativeWallet: {
                        increment: rcm.freeSignUpBonus,
                    },
                },
            });
        }
    }
    if (userReffer === null || userReffer === void 0 ? void 0 : userReffer.id) {
        yield prisma_1.default.user.update({
            where: {
                id: userReffer.id,
            },
            data: {
                referralCount: {
                    increment: 1,
                },
            },
        });
    }
    // reffer bonuse history
    if (userReffer) {
        const aa = yield prisma_1.default.transactionHistory.create({
            data: {
                amount: rcm.freeSignUpBonus,
                bonusFrom: user.email,
                charge: 0,
                userId: userReffer.id,
            },
        });
    }
    // sign up free bonus
    yield prisma_1.default.transactionHistory.create({
        data: {
            amount: rcm.freeSignUpBonus,
            bonusFrom: 'free signup',
            charge: 0,
            userId: user.id,
        },
    });
    // * Issue token to user
    const payloadData = {
        id: user.id,
        email: user.email,
        role: user.role,
    };
    const token = (0, auth_utils_1.createToken)(payloadData);
    return { token, user };
});
// register end
const userLogin = (data) => __awaiter(void 0, void 0, void 0, function* () {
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
    if (findUser) {
        if (!bcryptjs_1.default.compareSync(data.password, findUser.password)) {
            throw new ApiError_1.default(http_status_1.default.BAD_REQUEST, 'Invalid Credentials');
        }
        // * Issue token to user
        // * Issue token to user
        const payloadData = {
            id: findUser.id,
            email: findUser.email,
            role: findUser.role,
        };
        // console.log(payloadData);
        const token = (0, auth_utils_1.createToken)(payloadData);
        return {
            token,
        };
    }
});
const getAllFromDB = (filters, options) => __awaiter(void 0, void 0, void 0, function* () {
    const { limit, page, skip } = paginationHelper_1.paginationHelpers.calculatePagination(options);
    const { searchTerm } = filters, filterData = __rest(filters, ["searchTerm"]);
    const andConditions = [];
    if (searchTerm) {
        andConditions.push({
            OR: auth_constants_1.roomSearchableFields.map(field => ({
                [field]: {
                    contains: searchTerm,
                    mode: 'insensitive',
                },
            })),
        });
    }
    if (Object.keys(filterData).length > 0) {
        andConditions.push({
            AND: Object.keys(filterData).map(key => {
                if (auth_constants_1.roomRelationalFields.includes(key)) {
                    return {
                        [auth_constants_1.roomRelationalFieldsMapper[key]]: {
                            id: filterData[key],
                        },
                    };
                }
                else {
                    return {
                        [key]: {
                            equals: filterData[key],
                        },
                    };
                }
            }),
        });
    }
    const whereConditions = andConditions.length > 0 ? { AND: andConditions } : {};
    const result = yield prisma_1.default.user.findMany({
        where: whereConditions,
        skip,
        take: limit,
        orderBy: options.sortBy && options.sortOrder
            ? { [options.sortBy]: options.sortOrder }
            : {
                createdAt: 'desc',
            },
    });
    const total = yield prisma_1.default.user.count({
        where: whereConditions,
    });
    return {
        meta: {
            total,
            page,
            limit,
        },
        data: result,
    };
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
    getAllFromDB,
    getDataById,
    updateDataById,
    deleteDataById,
};
