"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_controller_1 = require("./auth.controller");
const router = (0, express_1.default)();
router.post('/', auth_controller_1.Controller.create); // register
router.post('/login', auth_controller_1.Controller.login); // login
router.post('/admin/login', auth_controller_1.Controller.adminLogin); // login
router.post('/change-password', auth_controller_1.Controller.changePassword); // change pasword
router.post('/forgot-password', auth_controller_1.Controller.forgetPassword); // forgot pasword
router.post('/reset-password', auth_controller_1.Controller.resetPassword);
router.get('/:id', auth_controller_1.Controller.getDataById);
router.patch('/:id', auth_controller_1.Controller.updateOneInDB);
router.delete('/:id', auth_controller_1.Controller.deleteByIdFromDB);
exports.authRoutes = router;
