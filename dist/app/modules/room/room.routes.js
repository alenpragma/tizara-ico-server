"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.userRoutes = void 0;
const express_1 = __importDefault(require("express"));
const room_controller_1 = require("./room.controller");
const router = (0, express_1.default)();
router.get('/:id', room_controller_1.RoomsController.getRoomsgById);
router.get('/', room_controller_1.RoomsController.getAllFromDB);
router.post('/', room_controller_1.RoomsController.createRooms);
router.patch('/:id', room_controller_1.RoomsController.updateOneInDB);
router.delete('/:id', room_controller_1.RoomsController.deleteRoomByIdFromDB);
exports.userRoutes = router;
