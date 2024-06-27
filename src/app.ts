import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import path from 'path';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import routes from './app/routes';

import cookieParser from 'cookie-parser';
import distributeDailyRoyalty from './app/cron';

const app: Application = express();

// app.use(cors());

app.use(
  cors({
    origin: [
      'https://official.tizaracoin.com',
      'https://official.tizaracoin.com',

      'http://localhost:3000',
      'http://localhost:3001',

      'https://tizara-admin.vercel.app',
      'https://tizara-user.vercel.app',

      'https://tizara-ico-user.vercel.app',
      'https://tizara-ico-admin.vercel.app',

      'https://tizara.vercel.app',
    ],
    credentials: true,
  }),
);

app.use(cookieParser());

//parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1', routes);
app.use('/api/cron', distributeDailyRoyalty);
app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// cron.schedule('*/2 * * * *', distributeDailyRoyalty, {
//   scheduled: true,
//   timezone: 'UTC',
// });

//global error handler
app.use(globalErrorHandler);

//handle not found
app.use((req: Request, res: Response, next: NextFunction) => {
  res.status(httpStatus.NOT_FOUND).json({
    success: false,
    message: 'Not Found',
    errorMessages: [
      {
        path: req.originalUrl,
        message: 'API Not Found',
      },
    ],
  });
  next();
});

export default app;
