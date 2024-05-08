import jwt, { Secret } from 'jsonwebtoken';
import config from '../../../config';

export function generateUniqueCode() {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 7; i++) {
    code += characters.charAt(Math.floor(Math.random() * characters.length));
  }
  return code;
}

interface jwtpaylode {
  name: string;
  email: string;
  role: string;
}

export const createToken = (payloadData: jwtpaylode) => {
  const token = jwt.sign(payloadData, config.secret as Secret, {
    expiresIn: '365d',
  });
  return token;
};
