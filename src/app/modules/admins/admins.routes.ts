import express from 'express';
import { Controller } from './admins.controller';
const router = express();

router.post('/create', Controller.create);

router.post('/login', Controller.adminLogin);

export const AdminRoutes = router;
