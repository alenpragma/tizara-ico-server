import express, { NextFunction, Request, Response } from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import { FileUploadHelper } from '../../../helpers/fileUploderHelper';
import auth from '../../middlewares/auth';
import { ProfileController } from './profile.controller';
import { ProfileValidation } from './profile.validations';
const router = express();

router.get(
  '/my-team',
  auth(ENUM_USER_ROLE.USER),
  ProfileController.getMyTeamFromDb,
);

router.get(
  '/identification-check/:identification',
  auth(ENUM_USER_ROLE.USER),
  ProfileController.getByidentification,
);

router.get(
  '/',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
  ProfileController.getProfile,
);

router.patch(
  '/:id',
  FileUploadHelper.upload.fields([
    { name: 'profileImage', maxCount: 1 },
    { name: 'nidPassFront', maxCount: 1 },
    { name: 'nidPassback', maxCount: 1 },
  ]),
  (req: Request, res: Response, next: NextFunction) => {
    // console.log(req.body.data);

    req.body = ProfileValidation.update.parse(JSON.parse(req.body.data));
    return ProfileController.updateOneInDB(req, res, next);
  },
);

// router.patch(
//   '/:id',
//   FileUploadHelper.upload.single('profile'),
//   (req: Request, res: Response, next: NextFunction) => {
//     req.body = ProfileValidation.update.parse(JSON.parse(req.body.data));

//     return ProfileController.updateOneInDB(req, res, next);
//   },
// );

// router.patch(
//   '/:id',
//   auth(ENUM_USER_ROLE.USER, ENUM_USER_ROLE.ADMIN),
//   FileUploadHelper.upload.single('file'),
//   (req: Request, res: Response, next: NextFunction) => {
//     console.log(req.body);

//     return;
//     return ProfileController.updateOneInDB(req, res, next);
//   },
// );

// router.patch(
//   '/:id',
//   auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
//   validateRequest(ProfileValidation.update),
//   ProfileController.updateOneInDB,
// );

// router.patch(
//   '/create-address/:id',
//   auth(ENUM_USER_ROLE.ADMIN, ENUM_USER_ROLE.USER),
//   ProfileController.updateAddressOneInDB,
// );

export const profileRoutes = router;
