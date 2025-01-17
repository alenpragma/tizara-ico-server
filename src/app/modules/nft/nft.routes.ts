import express, { NextFunction, Request, Response } from 'express';
import { ENUM_USER_ROLE } from '../../../enums/user';
import { FileUploadHelper } from '../../../helpers/fileUploderHelper';
import auth from '../../middlewares/auth';
import { Controller } from './nft.controller';
import { NftValidation } from './nft.validations';
const router = express();

router.post(
  '/',
  FileUploadHelper.upload.single('file'),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = NftValidation.createNftZodSchema.parse(
      JSON.parse(req.body.data),
    );

    return Controller.createToDb(req, res, next);
  },
);

router.get(
  '/active-nft',
  auth(ENUM_USER_ROLE.USER),
  Controller.getAllActiveFromDB,
);

router.get(
  '/',
  auth(ENUM_USER_ROLE.SUPER_ADMIN, ENUM_USER_ROLE.ADMIN),
  Controller.getAllFromDB,
);

router.patch(
  '/:id',
  FileUploadHelper.upload.single('file'),
  (req: Request, res: Response, next: NextFunction) => {
    req.body = NftValidation.createNftZodSchema.parse(
      JSON.parse(req.body.data),
    );

    return Controller.updateOneInDB(req, res, next);
  },
);

// router.patch(
//   '/:id',
//   // auth(ENUM_USER_ROLE.ADMIN),
//   // validateRequest(NftValidation.updateNftZodSchema),
//   Controller.updateOneInDB,
// );

export const NftRoutes = router;
