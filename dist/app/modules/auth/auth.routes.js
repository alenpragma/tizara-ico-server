"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.authRoutes = void 0;
const express_1 = __importDefault(require("express"));
const auth_controller_1 = require("./auth.controller");
const router = (0, express_1.default)();
router.post('/', auth_controller_1.Controller.create);
router.post('/login', auth_controller_1.Controller.login);
router.get('/:id', auth_controller_1.Controller.getDataById);
router.get('/', auth_controller_1.Controller.getAllFromDB);
router.patch('/:id', auth_controller_1.Controller.updateOneInDB);
router.delete('/:id', auth_controller_1.Controller.deleteByIdFromDB);
exports.authRoutes = router;
