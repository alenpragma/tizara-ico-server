"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.profileRoutes = void 0;
const express_1 = __importDefault(require("express"));
const user_1 = require("../../../enums/user");
const auth_1 = __importDefault(require("../../middlewares/auth"));
const validateRequest_1 = __importDefault(require("../../middlewares/validateRequest"));
const profile_controller_1 = require("./profile.controller");
const profile_validations_1 = require("./profile.validations");
const router = (0, express_1.default)();
router.get('/my-team', (0, auth_1.default)(user_1.ENUM_USER_ROLE.USER), profile_controller_1.ProfileController.getMyTeamFromDb);
router.get('/', (0, auth_1.default)(user_1.ENUM_USER_ROLE.ADMIN, user_1.ENUM_USER_ROLE.USER), profile_controller_1.ProfileController.getProfile);
router.patch('/:id', (0, auth_1.default)(user_1.ENUM_USER_ROLE.ADMIN, user_1.ENUM_USER_ROLE.USER), (0, validateRequest_1.default)(profile_validations_1.ProfileValidation.update), profile_controller_1.ProfileController.updateOneInDB);
exports.profileRoutes = router;
