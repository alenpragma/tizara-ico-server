import express from 'express';
import { RoomsController } from './room.controller';
const router = express();

router.get('/:id', RoomsController.getRoomsgById);
router.get('/', RoomsController.getAllFromDB);

router.post('/', RoomsController.createRooms);

router.patch('/:id', RoomsController.updateOneInDB);

router.delete('/:id', RoomsController.deleteRoomByIdFromDB);

export const userRoutes = router;
