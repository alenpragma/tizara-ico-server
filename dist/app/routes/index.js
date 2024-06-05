"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const auth_routes_1 = require("../modules/auth/auth.routes");
const buyToken_routes_1 = require("../modules/buyToken/buyToken.routes");
const depositMethod_routes_1 = require("../modules/depositMethod/depositMethod.routes");
const depositRequest_route_1 = require("../modules/depositRequest/depositRequest.route");
const generalSettings_routes_1 = require("../modules/generalSettings/generalSettings.routes");
const levelBonus_routes_1 = require("../modules/levelBonus/levelBonus.routes");
const profile_routes_1 = require("../modules/profile/profile.routes");
const rcm_routes_1 = require("../modules/rcmSetting/rcm.routes");
const royHistory_routes_1 = require("../modules/royHistory/royHistory.routes");
const stakeCoinSettings_routes_1 = require("../modules/stackCoinSettings/stakeCoinSettings.routes");
const stakelevelBonus_routes_1 = require("../modules/stakelevelBonus/stakelevelBonus.routes");
const transaction_routes_1 = require("../modules/transaction/transaction.routes");
const users_routes_1 = require("../modules/users/users.routes");
const usersStake_routes_1 = require("../modules/usersStake/usersStake.routes");
const rcm_routes_2 = require("../modules/wallet/rcm.routes");
const router = express_1.default.Router();
const moduleRoutes = [
    {
        path: '/auth',
        route: auth_routes_1.authRoutes,
    },
    {
        path: '/profile',
        route: profile_routes_1.profileRoutes,
    },
    {
        path: '/rcm-settings',
        route: rcm_routes_1.RcmRoutes,
    },
    {
        path: '/transaction-history',
        route: transaction_routes_1.TransactionHistory,
    },
    {
        path: '/deposit-method',
        route: depositMethod_routes_1.DepositMethodRoutes,
    },
    {
        path: '/all-users',
        route: users_routes_1.UsersRoutes,
    },
    {
        path: '/deposit-request',
        route: depositRequest_route_1.DepositRequestRoutes,
    },
    {
        path: '/user-wallet',
        route: rcm_routes_2.WalletRoutes,
    },
    {
        path: '/general-settings',
        route: generalSettings_routes_1.GeneralSettingRoute,
    },
    {
        path: '/buy-token',
        route: buyToken_routes_1.BuyTokenRoute,
    },
    {
        path: '/stack-coin-settings',
        route: stakeCoinSettings_routes_1.StackCoinSettingsRoutes,
    },
    {
        path: '/stack-now',
        route: usersStake_routes_1.StakeNowRoutes,
    },
    {
        path: '/stack-level-bonus',
        route: stakelevelBonus_routes_1.StakelevelBonusRoutes,
    },
    {
        path: '/stack-bonus-history',
        route: levelBonus_routes_1.LevelBonusRoutes,
    },
    {
        path: '/roy-bonus-historys',
        route: royHistory_routes_1.RoyBonusHistoryRoutes,
    },
    // {
    //   path: '/corn',
    //   route: distributeDailyRoyalty,
    // },
];
moduleRoutes.forEach(route => router.use(route.path, route.route));
exports.default = router;
