"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_cron_1 = __importDefault(require("node-cron"));
const app_1 = __importDefault(require("./app"));
const config_1 = __importDefault(require("./config"));
function flutter() {
    return __awaiter(this, void 0, void 0, function* () {
        const server = app_1.default.listen(config_1.default.port, () => {
            console.log(`Server running on port ${config_1.default.port}`);
        });
        const exitHandler = () => {
            if (server) {
                server.close(() => {
                    console.log('Server closed');
                    process.exit(0); // Exit with code 0 for successful exit
                });
            }
            else {
                process.exit(0); // Exit with code 0 even if server is not defined
            }
        };
        const unexpectedErrorHandler = (error) => {
            console.error(error);
            exitHandler();
        };
        process.on('unhandledRejection', unexpectedErrorHandler);
        // Handle SIGINT (Ctrl+C) to gracefully shut down the server during development
        process.on('SIGINT', () => {
            console.log('SIGINT received');
            exitHandler();
        });
        process.on('SIGTERM', () => {
            console.log('SIGTERM received');
            exitHandler();
        });
        // Add cron job setup here
        // setupCronJobs();
    });
}
function setupCronJobs() {
    // Example: Cron job that runs every minute
    node_cron_1.default.schedule('*/1 * * * * *', () => __awaiter(this, void 0, void 0, function* () {
        try {
            console.log('Cron job executed at', new Date().toISOString());
            // Add your async cron job logic here
        }
        catch (error) {
            console.error('Error executing cron job:', error);
        }
    }));
    // Add more cron jobs as needed
}
flutter();
