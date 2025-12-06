import cron from "node-cron";

import distributeDailyRoyalty from './app/cron';
import { handleActiveTeamByStake } from './app/cron/activeTeamUsersByStake';
import { handleActiveTeamByAdminDeposit } from './app/cron/handleActiveTeamByAdminDeposit';
import nftBonsuProfitBounty from './app/cron/nftBonsuProfitBounty';
import distributeMonthlyNFTRoi from './app/cron/nftRoiCorn';
import profitBounty from './app/cron/profitBounty';
import distributeDailyStakeLogBonus from './app/cron/stakeLogBonus';
import stakeLogProfitBounty from './app/cron/stakeLogProfitBounty';
import handlelRankLastFour from './app/cron/stakingRankLastFour';
import { handleRankOneTwo } from './app/cron/stakingRankOneTwo';
import updateTizaraPrice from './app/cron/tizaraPrice';
import { logger } from "./shared/logger";

export function initCronJobs() {
    if (process.env.NODE_ENV !== "production") {
        logger.info("⏸️ Cron jobs disabled (NODE_ENV != production)");
        return;
    }

    logger.info("✅ Cron jobs initialized in production");

    // team activate by stake  start
    cron.schedule('0 */6 * * *', handleActiveTeamByStake, {
        scheduled: true,
        timezone: 'UTC',
    });

    cron.schedule('5 0 * * *', handleActiveTeamByStake, {
        scheduled: true,
        timezone: 'UTC',
    });

    cron.schedule('20 0 * * *', handleActiveTeamByAdminDeposit, {
        scheduled: true,
        timezone: 'UTC',
    });

    //111

    // team activate by stake  end

    cron.schedule('30 2 * * *', distributeDailyRoyalty, {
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

    //  stake logs cron
    cron.schedule('15 2 * * *', distributeDailyStakeLogBonus, {
        scheduled: true,
        timezone: 'UTC',
    });

    //  stake logs bounty cron
    cron.schedule('45 2 * * *', stakeLogProfitBounty, {
        scheduled: true,
        timezone: 'UTC',
    });

    // run for Rank 1 and Rank 2  = 12:10 am
    cron.schedule('10 0 * * *', handleRankOneTwo, {
        scheduled: true,
        timezone: 'UTC',
    });

    cron.schedule('30 18 * * *', handlelRankLastFour, {
        scheduled: true,
        timezone: 'UTC',
    });

    cron.schedule('*/2 * * * *', updateTizaraPrice, {
        scheduled: true,
        timezone: 'UTC',
    });

}
