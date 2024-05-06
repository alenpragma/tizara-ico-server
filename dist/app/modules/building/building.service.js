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
exports.BuildingService = void 0;
const paginationHelper_1 = require("../../../helpers/paginationHelper");
const prisma_1 = __importDefault(require("../../../shared/prisma"));
const building_constants_1 = require("./building.constants");
const createBuilding = (data) => __awaiter(void 0, void 0, void 0, function* () {
    console.log(data, 'this is data');
    const result = yield prisma_1.default.building.create({
        data,
    });
    return result;
});
const getAllBuilding = (filters, options) => __awaiter(void 0, void 0, void 0, function* () {
    console.log(filters, options);
    // paginations
    const { page, limit, skip } = paginationHelper_1.paginationHelpers.calculatePagination(options);
    // search data
    const { searchTerm } = filters;
    const andCondations = [];
    if (searchTerm) {
        andCondations.push({
            OR: building_constants_1.buildingFilterableFieldes.map(field => ({
                [field]: {
                    contains: searchTerm,
                    mode: 'insensitive',
                },
            })),
        });
    }
    const whereCondations = andCondations.length > 0 ? { AND: andCondations } : {};
    const result = yield prisma_1.default.building.findMany({
        skip,
        take: limit,
        where: whereCondations,
        orderBy: options.sortBy && options.sortOrder
            ? {
                [options.sortBy]: options.sortOrder,
            }
            : {
                createdAt: 'desc',
            },
    });
    const total = yield prisma_1.default.building.count();
    return {
        meta: {
            total,
            page,
            limit,
        },
        data: result,
    };
});
const getBuildingById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.building.findUnique({
        where: { id },
    });
    return result;
});
const updateBuildingInDB = (id, payload) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.building.update({
        where: {
            id,
        },
        data: payload,
        include: {
            rooms: true,
        },
    });
    return result;
});
const deleteBuildingById = (id) => __awaiter(void 0, void 0, void 0, function* () {
    const result = yield prisma_1.default.building.delete({
        where: {
            id,
        },
        include: {
            rooms: true,
        },
    });
    return result;
});
exports.BuildingService = {
    createBuilding,
    getAllBuilding,
    getBuildingById,
    updateBuildingInDB,
    deleteBuildingById,
};
