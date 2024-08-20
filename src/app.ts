import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import path from 'path';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import routes from './app/routes';

// import distributeMonthlyNFTRoi from './app/cron/backupNftCron';
// import profitBounty from './app/cron/profitBounty';
// import allTransaction from './app/cron/transactionPaymentCorn';
// import cron from 'node-cron';
// import distributeDailyRoyalty from './app/cron';

const app: Application = express();

// app.use(cors());

app.use(
  cors({
    origin: [
      'https://official.tizaracoin.com',
      'https://tizara-ico-admin-sigma.vercel.app',

      'http://localhost:3000',
      'http://localhost:3001',
      'http://localhost:4000',
      'https://tizara-admin-theta.vercel.app',
      'https://tizara-ico-user-ten.vercel.app',
    ],
    credentials: true,
  }),
);

app.use(cookieParser());

//parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

app.use('/api/v1', routes);

// app.use('/profit', profitBounty);
// app.use('/api/send-transaction', allTransaction);
// app.use('/api/nftcron', distributeMonthlyNFTRoi);
// app.use('/api/cron', distributeDailyRoyalty);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// cron.schedule('0 1 * * *', profitBounty, {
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

// cron.schedule('0 3 * * *', distributeDailyRoyalty, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// cron.schedule('0 4 * * *', profitBounty, {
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
