import express, { NextFunction, Request, Response } from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import { FileUploadHelper } from '../../../helpers/fileUploderHelper';
import auth from '../../middlewares/auth';
import { ProfileController } from './profile.controller';
const router = express();

router.get(
  '/my-team',
  auth(ENUM_USER_ROLE.USER),
  ProfileController.getMyTeamFromDb,
);

router.get(
  '/',
  auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
  ProfileController.getProfile,
);

router.patch(
  '/:id',
  auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN),
  FileUploadHelper?.upload?.single('file'),
  (req: Request, res: Response, next: NextFunction) => {
    return ProfileController.updateOneInDB(req, res, next);
  },
);

// router.patch(
//   '/:id',
//   auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
//   validateRequest(ProfileValidation.update),
//   ProfileController.updateOneInDB,
// );

export const profileRoutes = router;
