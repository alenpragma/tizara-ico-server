/* eslint-disable no-undef */
import dotenv from 'dotenv';
import path from 'path';

dotenv.config({ path: path.join(process.cwd(), '.env') });

export default {
  env: process.env.NODE_ENV,
  port: process.env.PORT,
  database_url: process.env.DATABASE_URL,

  secret: process.env.JWT_SECRET,
  bycrypt_salt_rounds: process.env.BCRYPT_SALT_ROUNDS,
  secret_expires_in: process.env.JWT_SECRET_EXPIRES_IN,

  wallet_secret_key: process.env.WALLET_SECRET_KEY,
  admin_wallet: process.env.ADMIN_WALLET,

  domain: process.env.DOMAIN,
  base_url: process.env.DOMAIN,

  resetlink: process.env.RESET_PASS_UI_LINK,
  email: process.env.EMAIL,
  appPass: process.env.APP_PASS,

  secret_key: process.env.PAYMENT_SECRET_KEY,
  jwt_token: process.env.PAYMENT_JWT_TOKEN,

  refresh_secret: process.env.JWT_REFRESH_SECRET,
  refresh_secret_expires_in: process.env.JWT_REFRESH_SECRET_EXPIRES_IN,

  now_payment_key: process.env.NOWPAYMENTS_API_KEY,

  // refresh_secret: process.env.JWT_REFRESH_SECRET,
  // expires_in: process.env.JWT_EXPIRES_IN,
  // refresh_expires_in: process.env.JWT_REFRESH_EXPIRES_IN,
};
