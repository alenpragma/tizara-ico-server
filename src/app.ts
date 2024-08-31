import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import path from 'path';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import routes from './app/routes';

import rateLimit from 'express-rate-limit';

// import distributeDailyRoyalty from './app/cron';
// import profitBounty from './app/cron/profitBounty';

// import cron from 'node-cron';
// import nftBonsuProfitBounty from './app/cron/nftBonsuProfitBounty';
// import distributeMonthlyNFTRoi from './app/cron/nftRoiCorn';
// import allTransaction from './app/cron/transactionPaymentCorn';

const app: Application = express();

app.use(cors());
// app.use(
//   cors({
//     origin: [
//       'https://official.tizaracoin.com',
//       'https://tizara-ico-admin-sigma.vercel.app',

//       'http://localhost:3000',
//       'http://localhost:3001',
//       'http://localhost:4000',
//       'http://localhost:4001',
//       'https://tizara-admin-theta.vercel.app',
//       'https://tizara-ico-user-ten.vercel.app',
//     ],
//     credentials: true,
//   }),
// );

// app.use(
//   cors({
//     origin: ['*'],
//     credentials: true,
//   }),
// );

app.use(cookieParser());

//parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
  windowMs: 25 * 60 * 1000,
  max: 10,
  message: 'Too many requests, please try again later.',
  headers: true, // Send custom rate limit header with limit and remaining
});

app.use('/api/v1/limit', limiter);

app.use('/api/v1/limit', routes);

app.use('/api/v1', routes);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// cron.schedule('0 3 * * *', distributeDailyRoyalty, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// cron.schedule('*/10 * * * *', allTransaction, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// cron.schedule('0 2 * * *', distributeMonthlyNFTRoi, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// cron.schedule('0 1 * * *', nftBonsuProfitBounty, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// // 1 am utc time
// cron.schedule('30 1 * * *', profitBounty, {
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
