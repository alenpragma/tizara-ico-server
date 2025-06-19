import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './payment.controller';
const router = express();

router.post(
  '/create-invoice',
  auth(ENUM_USER_ROLE.USER),
  Controller.createInvoices,
);

router.post('/ipn', Controller.ipn);

export const AutoPayRoutes = router;
