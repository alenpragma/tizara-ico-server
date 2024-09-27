import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import path from 'path';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import routes from './app/routes';

import rateLimit from 'express-rate-limit';

import cron from 'node-cron';
import distributeDailyRoyalty from './app/cron';
import nftBonsuProfitBounty from './app/cron/nftBonsuProfitBounty';
import distributeMonthlyNFTRoi from './app/cron/nftRoiCorn';
import profitBounty from './app/cron/profitBounty';
import allTransaction from './app/cron/transactionPaymentCorn';

const app: Application = express();

app.use(cors());

// // const allowedDomain = 'http://official.tizaracoin.com';
// const allowedDomain = 'http://localhost:3000';

// const corsOptions: CorsOptions = {
//   origin: function (
//     origin: string | undefined,
//     // eslint-disable-next-line no-unused-vars
//     callback: (err: Error | null, allow?: boolean) => void,
//   ) {
//     // Allow requests with no origin (like Postman or curl) and from the allowed domain
//     if (!origin || origin === allowedDomain) {
//       callback(null, true);
//     } else {
//       callback(new Error('Not allowed by CORS'));
//     }
//   },
// };

// Use CORS with the defined options
// app.use(cors(corsOptions));

app.use(cookieParser());
//parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
  windowMs: 3 * 60 * 60 * 1000,
  max: 10,
  message: 'Too many requests, please try again later.',
  headers: true, // Send custom rate limit header with limit and remaining
});

app.use('/api/v1/limit', routes);

app.use('/api/v1/limit', limiter);

app.use('/api/v1', routes);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

cron.schedule('*/10 * * * *', allTransaction, {
  scheduled: true,
  timezone: 'UTC',
});

cron.schedule('0 3 * * *', distributeDailyRoyalty, {
  scheduled: true,
  timezone: 'UTC',
});

cron.schedule('0 2 * * *', distributeMonthlyNFTRoi, {
  scheduled: true,
  timezone: 'UTC',
});

cron.schedule('0 1 * * *', nftBonsuProfitBounty, {
  scheduled: true,
  timezone: 'UTC',
});

// 1 am utc time
cron.schedule('30 1 * * *', profitBounty, {
  scheduled: true,
  timezone: 'UTC',
});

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
