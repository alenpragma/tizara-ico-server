"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.TransactionHistory = void 0;
const express_1 = __importDefault(require("express"));
const user_1 = require("../../../enums/user");
const auth_1 = __importDefault(require("../../middlewares/auth"));
const transaction_controller_1 = require("./transaction.controller");
const router = (0, express_1.default)();
router.get('/all-users', (0, auth_1.default)(user_1.ENUM_USER_ROLE.ADMIN), transaction_controller_1.Controller.getAllFromDBForAdmin);
router.get('/', (0, auth_1.default)(user_1.ENUM_USER_ROLE.USER), transaction_controller_1.Controller.getAllFromDB);
router.post('/', (0, auth_1.default)(user_1.ENUM_USER_ROLE.USER), transaction_controller_1.Controller.createToDb);
router.patch('/:id', (0, auth_1.default)(user_1.ENUM_USER_ROLE.USER), transaction_controller_1.Controller.updateOneInDB);
exports.TransactionHistory = router;
