import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './nftPurchaseHistory.controller';
const router = express();

router.get(
  '/all-users-history',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDBForAdmin,
);

router.get('/', auth(ENUM_USER_ROLE.USER), Controller.getAllFromDB);

// router.post('/', auth(ENUM_USER_ROLE.USER), Controller.createToDb);
// router.patch('/:id', auth(ENUM_USER_ROLE.USER), Controller.updateOneInDB);

export const TransactionHistory = router;
