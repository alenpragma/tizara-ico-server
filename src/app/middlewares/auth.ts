import { NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import { Secret } from 'jsonwebtoken';
import config from '../../config';
import ApiError from '../../errors/ApiError';
import { jwtHelpers } from '../../helpers/jwtHelpers';

const auth =
  (...requiredRoles: string[]) =>
    async (req: Request, res: Response, next: NextFunction) => {
      try {
        //get authorization token
        const token = req.headers.authorization;

        if (!token) {
          throw new ApiError(httpStatus.UNAUTHORIZED, 'You are not authorized');
        }

        // verified token
        let verifyUser = null;
        try {
          verifyUser = jwtHelpers.verifyToken(token, config.secret as Secret);
        } catch (error) {
          throw new ApiError(httpStatus.FORBIDDEN, 'Invalid user');
        }
        req.user = verifyUser; // role, userId

        if (requiredRoles.length && !requiredRoles.includes(verifyUser.role)) {
          throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden');
        }

        // const user = await prisma.user.findUnique({
        //   where: {
        //     id: verifyUser.id,
        //   },
        // });
        // if (user?.status === false) {
        //   throw new ApiError(httpStatus.FORBIDDEN, 'Forbidden');
        // }
        // console.log(new Date());
        next();
      } catch (error) {
        next(error);
      }
    };

export default auth;
