import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import { processImage, upload } from '../../../helpers/uplode';
import auth from '../../middlewares/auth';
import { Controller } from './ticket.controller';
const router = express();

router.post(
  '/create',
  upload.single('image'),
  processImage,
  auth(ENUM_USER_ROLE.USER),
  Controller.createToDb,
);

router.post(
  '/create-replay',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.SUPER_ADMIN),
  upload.single('image'),
  processImage,
  Controller.createReplayToDb,
);

router.get(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
  Controller.getByIdFromDB,
);
router.get(
  '/',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
  Controller.getAllFromDB,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
  Controller.updateOneInDB,
);

export const TicketRoutes = router;
