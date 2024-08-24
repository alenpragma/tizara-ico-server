import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './home.controller';

const router = express();

router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

router.get(
  '/admin/wallet-count',
  auth(ENUM_USER_ROLE.ADMIN),
  Controller.getwalletCount,
);

router.get('/admin/all-data', Controller.getAdminPanelCount);

// router.patch('/:id', auth(ENUM_USER_ROLE.ADMIN), Controller.updateOneInDB);

export const HomeRoutes = router;
