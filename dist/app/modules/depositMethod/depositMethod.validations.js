"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.DepositMethodValidation = void 0;
const zod_1 = require("zod");
const createDepositMethodZodSchema = zod_1.z.object({
    body: zod_1.z.object({
        paymentMethod: zod_1.z.string({
            required_error: 'Payment Method is required',
        }),
        network: zod_1.z.string({
            required_error: 'Network is required',
        }),
        walletNo: zod_1.z.string({
            required_error: 'Wallet No is required',
        }),
        minimum: zod_1.z.number().min(1, { message: 'minimum is required' }),
        maximum: zod_1.z.number({
            required_error: 'Maximum is required',
        }),
        status: zod_1.z.string({}).optional(),
    }),
});
const updateDepositMethodZodSchema = zod_1.z.object({
    body: zod_1.z.object({
        paymentMethod: zod_1.z
            .string({
            required_error: 'Payment Method is required',
        })
            .optional(),
        network: zod_1.z
            .string({
            required_error: 'Network is required',
        })
            .optional(),
        walletNo: zod_1.z
            .string({
            required_error: 'Wallet No is required',
        })
            .optional(),
        minimum: zod_1.z.number().min(1, { message: 'Minimum is required' }).optional(),
        maximum: zod_1.z
            .number({
            required_error: 'Maximum is required',
        })
            .optional(),
        status: zod_1.z
            .string()
            .optional()
            .refine(val => val === 'ACTIVE' || val === 'INACTIVE', {
            message: "Status must be either 'ACTIVE' or 'INACTIVE'",
        }),
    }),
});
exports.DepositMethodValidation = {
    createDepositMethodZodSchema,
    updateDepositMethodZodSchema,
};
