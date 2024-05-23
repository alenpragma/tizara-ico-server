"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepositMethodRoutes = void 0;
const express_1 = __importDefault(require("express"));
const user_1 = require("../../../enums/user");
const auth_1 = __importDefault(require("../../middlewares/auth"));
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const depositMethod_controller_1 = require("./depositMethod.controller");
const depositMethod_validations_1 = require("./depositMethod.validations");
const router = (0, express_1.default)();
router.get('/', 
// auth(ENUM_USER_ROLE.ADMIN),
depositMethod_controller_1.Controller.getAllFromDB);
router.post('/', (0, auth_1.default)(user_1.ENUM_USER_ROLE.ADMIN), (0, validateRequest_1.default)(depositMethod_validations_1.DepositMethodValidation.createDepositMethodZodSchema), depositMethod_controller_1.Controller.createToDb);
router.patch('/:id', (0, auth_1.default)(user_1.ENUM_USER_ROLE.ADMIN), (0, validateRequest_1.default)(depositMethod_validations_1.DepositMethodValidation.updateDepositMethodZodSchema), depositMethod_controller_1.Controller.updateOneInDB);
exports.DepositMethodRoutes = router;
