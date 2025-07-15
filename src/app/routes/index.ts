import express from 'express';
import { AdminRoutes } from '../modules/admins/admins.routes';
import { authRoutes } from '../modules/auth/auth.routes';
import { BuyTokenRoute } from '../modules/buyToken/buyToken.routes';
import { cryptomusRoutes } from '../modules/cryptomus/cryptomus.routes';
import { DepositMethodRoutes } from '../modules/depositMethod/depositMethod.routes';
import { DepositRequestRoutes } from '../modules/depositRequest/depositRequest.route';
import { DepositWalletWithdraw } from '../modules/depositWalletTransfer/depositWalletTransfer.routes';
import { ExchagneAndConvartRoutes } from '../modules/exchangeAndConvart/exchangeAndConvart.routes';
import { ExchangeConvartSettingRoutes } from '../modules/exchangeConvartSetting/exchangeConvartSetting.routes';
import { GeneralSettingRoute } from '../modules/generalSettings/generalSettings.routes';
import { HomeRoutes } from '../modules/home/home.routes';
import { LevelBonusRoutes } from '../modules/levelBonus/levelBonus.routes';
import { NftRoutes } from '../modules/nft/nft.routes';
import { NFTBonusSettingsRoutes } from '../modules/nftBonusSetting/nftBonusSetting.routes';
import { NftDailyRoiBonusHistoryRoutes } from '../modules/nftDailyRoiBonusHistory/nftDailyRoiBonusHistory.routes';
import { NftLevelBonusRoutes } from '../modules/nftLevelBonus/nftLevelBonus.routes';
import { NftProfitBountySettingsRoutes } from '../modules/nftProfitBountyBonusSettings/profitBountySettings.routes';
import { NftPurchaseRoutes } from '../modules/nftPurchase/nftPurchase.routes';
import { NFTWalletRoutes } from '../modules/nftWallet/nftWallet.routes';
import { AutoPayRoutes } from '../modules/payment/payment.routes';
import { PopupModalRoutes } from '../modules/popupModal/popupModal.routes';
import { profileRoutes } from '../modules/profile/profile.routes';
import { ProfitBountySettingsRoutes } from '../modules/profitBountyBonus/profitBountySettings.routes';
import { RankRoutes } from '../modules/rankTeam/rankTeam.routes';
import { RcmRoutes } from '../modules/rcmSetting/rcm.routes';
import { RoyBonusHistoryRoutes } from '../modules/royHistory/royHistory.routes';
import { SpecialRcm } from '../modules/specialRcm/specialRcm.routes';
import { StackCoinSettingsRoutes } from '../modules/stackCoinSettings/stakeCoinSettings.routes';
import { StakelevelBonusRoutes } from '../modules/stakelevelBonus/stakelevelBonus.routes';
import { Test } from '../modules/test/test.routes';
import { TicketRoutes } from '../modules/ticket/ticket.routes';
import { TizaraMyWalletTransferAndUsdWithdraw } from '../modules/TizaraTransferUsdWithdraw/TizaraTransferUsdWithdraw.routes';
import { TransactionHistory } from '../modules/transaction/transaction.routes';
import { TransferAndExchangeToDeposit } from '../modules/UsdTransfer/UsdTransfer.routes';
import { UsersRoutes } from '../modules/users/users.routes';
import { StakeNowRoutes } from '../modules/usersStake/usersStake.routes';
import { StakeLogsRoutes } from '../modules/usersStakeLogs/usersStakeLogs.routes';
import { walletRoutes } from '../modules/wallet/wallet.routes';
import { WithdrawRoute } from '../modules/withdraw/withdraw.routes';
import { withdrowSettingsRoutes } from '../modules/withdrawSettings/withdrawSettings.routes';

const router = express.Router();

const moduleRoutes = [
  {
    path: '/auth',
    route: authRoutes,
  },
  {
    path: '/admin-auth',
    route: AdminRoutes,
  },
  {
    path: '/profile',
    route: profileRoutes,
  },
  {
    path: '/rcm-settings',
    route: RcmRoutes,
  },
  {
    path: '/transaction-history',
    route: TransactionHistory,
  },
  {
    path: '/deposit-method',
    route: DepositMethodRoutes,
  },
  {
    path: '/all-users',
    route: UsersRoutes,
  },
  {
    path: '/deposit-request',
    route: DepositRequestRoutes,
  },
  {
    path: '/user-wallet',
    route: walletRoutes,
  },
  {
    path: '/general-settings',
    route: GeneralSettingRoute,
  },
  {
    path: '/buy-token',
    route: BuyTokenRoute,
  },
  {
    path: '/stack-coin-settings',
    route: StackCoinSettingsRoutes,
  },
  {
    path: '/stack-now',
    route: StakeNowRoutes,
  },
  {
    path: '/stack-level-bonus',
    route: StakelevelBonusRoutes,
  },
  {
    path: '/stack-bonus-history',
    route: LevelBonusRoutes,
  },
  {
    path: '/roy-bonus-historys',
    route: RoyBonusHistoryRoutes,
  },
  // nft routes
  {
    path: '/nft',
    route: NftRoutes,
  },
  {
    path: '/nft-purchese',
    route: NftPurchaseRoutes,
  },

  {
    path: '/nft-level-bonus',
    route: NftLevelBonusRoutes,
  },

  {
    path: '/nft-bonus-settings',
    route: NFTBonusSettingsRoutes,
  },
  {
    path: '/nft-wallets',
    route: NFTWalletRoutes,
  },
  {
    path: '/nft-monthly-roi-history',
    route: NftDailyRoiBonusHistoryRoutes,
  },

  // reward profit bounty
  {
    path: '/profit-bounty',
    route: ProfitBountySettingsRoutes,
  },

  {
    path: '/nft-profit-bounty',
    route: NftProfitBountySettingsRoutes,
  },

  {
    path: '/tizara-exchagne-and-convart',
    route: ExchagneAndConvartRoutes,
  },

  {
    path: '/home',
    route: HomeRoutes,
  },
  {
    path: '/exchange-settings',
    route: ExchangeConvartSettingRoutes,
  },

  {
    path: '/withdraw-settings',
    route: withdrowSettingsRoutes,
  },

  {
    path: '/withdrow-request',
    route: WithdrawRoute,
  },
  {
    path: '/pay',
    route: cryptomusRoutes,
  },

  {
    path: '/usd-transfer',
    route: TransferAndExchangeToDeposit,
  },

  {
    path: '/special-rcm',
    route: SpecialRcm,
  },

  {
    path: '/my-wallet',
    route: TizaraMyWalletTransferAndUsdWithdraw,
  },

  {
    path: '/deposit-wallet',
    route: DepositWalletWithdraw,
  },

  {
    path: '/popup',
    route: PopupModalRoutes,
  },

  {
    path: '/ticket',
    route: TicketRoutes,
  },
  //

  {
    path: '/stake-logs',
    route: StakeLogsRoutes,
  },

  {
    path: '/rank',
    route: RankRoutes,
  },


  {
    path: '/autoPayRoutes',
    route: AutoPayRoutes,
  },

  //
  {
    path: '/test',
    route: Test,
  },
];

moduleRoutes.forEach(route => router.use(route.path, route.route));
export default router;
