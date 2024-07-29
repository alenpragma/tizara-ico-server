import express from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import auth from '../../middlewares/auth';
import { Controller } from './nftBonusSetting.controller';
const router = express();

router.get(
  '/',
  // auth(ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDB,
);

router.post('/', auth(ENUM_USER_ROLE.ADMIN), Controller.createToDb);

router.patch('/:id', auth(ENUM_USER_ROLE.ADMIN), Controller.updateOneInDB);

export const NFTBonusSettingsRoutes = router;
