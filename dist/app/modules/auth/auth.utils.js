"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createToken = exports.generateUniqueCode = void 0;
const jsonwebtoken_1 = __importDefault(require("jsonwebtoken"));
function generateUniqueCode() {
    const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
    let code = '';
    for (let i = 0; i < 7; i++) {
        code += characters.charAt(Math.floor(Math.random() * characters.length));
    }
    return code;
}
exports.generateUniqueCode = generateUniqueCode;
const createToken = (payloadData, secret, expiresIn) => {
    const token = jsonwebtoken_1.default.sign(payloadData, secret, {
        expiresIn,
    });
    return token;
};
exports.createToken = createToken;
// export const createToken = (payloadData: jwtpaylode, secret: Secret,
//   expiresIn: string, ) => {
//   const token = jwt.sign(payloadData, secret, {
//     expiresIn: '365d',
//   });
//   return token;
// };
