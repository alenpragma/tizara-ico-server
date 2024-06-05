"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const http_status_1 = __importDefault(require("http-status"));
const globalErrorHandler_1 = __importDefault(require("./app/middlewares/globalErrorHandler"));
const routes_1 = __importDefault(require("./app/routes"));
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const cron_1 = __importDefault(require("./app/cron"));
// import cron from 'node-cron';
const app = (0, express_1.default)();
// app.use(cors());
app.use((0, cors_1.default)({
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
}));
app.use((0, cookie_parser_1.default)());
//parser
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use('/api/v1', routes_1.default);
app.use('/api/cron', cron_1.default);
// cron.schedule('*/2 * * * *', distributeDailyRoyalty, {
//   scheduled: true,
//   timezone: 'UTC',
// });
//global error handler
app.use(globalErrorHandler_1.default);
//handle not found
app.use((req, res, next) => {
    res.status(http_status_1.default.NOT_FOUND).json({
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
exports.default = app;
