import cookieParser from 'cookie-parser';
import cors from 'cors';
import express, { Application, NextFunction, Request, Response } from 'express';
import httpStatus from 'http-status';
import path from 'path';
import globalErrorHandler from './app/middlewares/globalErrorHandler';
import routes from './app/routes';

import rateLimit from 'express-rate-limit';
import { initCronJobs } from './initCronJobs';

// import cron from 'node-cron';

// import distributeDailyRoyalty from './app/cron';
// import { handleActiveTeamByStake } from './app/cron/activeTeamUsersByStake';
// import { handleActiveTeamByAdminDeposit } from './app/cron/handleActiveTeamByAdminDeposit';
// import nftBonsuProfitBounty from './app/cron/nftBonsuProfitBounty';
// import distributeMonthlyNFTRoi from './app/cron/nftRoiCorn';
// import profitBounty from './app/cron/profitBounty';
// import distributeDailyStakeLogBonus from './app/cron/stakeLogBonus';
// import stakeLogProfitBounty from './app/cron/stakeLogProfitBounty';
// import handlelRankLastFour from './app/cron/stakingRankLastFour';
// import { handleRankOneTwo } from './app/cron/stakingRankOneTwo';
// import updateTizaraPrice from './app/cron/tizaraPrice';

const app: Application = express();

app.use(
  cors({
    origin: [
      'http://localhost:3000',
      'http://localhost:4000',
      'https://admin.tizaracoin.com',
      'https://official.tizaracoin.com',
      "https://tizara-admin-theta.vercel.app"
    ],
    credentials: true,
  }),
);

app.use(cookieParser());
//parser
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const limiter = rateLimit({
  windowMs: 3 * 60 * 60 * 1000,
  max: 10,
  message: 'Too many requests, please try again later.',
  headers: true,
});

app.use('/api/v1/limit', routes);

app.use('/api/v1/limit', limiter);

app.use('/api/v1', routes);

app.use('/uploads', express.static(path.join(__dirname, '../uploads')));

// init cron jobs (only production)
initCronJobs();

// // team activate by stake  start
// cron.schedule('0 */6 * * *', handleActiveTeamByStake, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// cron.schedule('5 0 * * *', handleActiveTeamByStake, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// cron.schedule('20 0 * * *', handleActiveTeamByAdminDeposit, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// //111

// // team activate by stake  end

// cron.schedule('30 2 * * *', distributeDailyRoyalty, {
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

// //  stake logs cron
// cron.schedule('15 2 * * *', distributeDailyStakeLogBonus, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// //  stake logs bounty cron
// cron.schedule('45 2 * * *', stakeLogProfitBounty, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// // run for Rank 1 and Rank 2  = 12:10 am
// cron.schedule('10 0 * * *', handleRankOneTwo, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// cron.schedule('30 18 * * *', handlelRankLastFour, {
//   scheduled: true,
//   timezone: 'UTC',
// });

// cron.schedule('* * * * *', updateTizaraPrice, {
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
