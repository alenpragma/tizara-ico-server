import express from 'express';
import { authRoutes } from '../modules/auth/auth.routes';
import { profileRoutes } from '../modules/profile/profile.routes';
import { RcmRoutes } from '../modules/rcmSetting/rcm.routes';

const router = express.Router();

const moduleRoutes = [
  {
    path: '/auth',
    route: authRoutes,
  },
  {
    path: '/profile',
    route: profileRoutes,
  },
  {
    path: '/rcm-settings',
    route: RcmRoutes,
  },
];

moduleRoutes.forEach(route => router.use(route.path, route.route));
export default router;
