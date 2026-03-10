import httpStatus from 'http-status';
import nodemailer from 'nodemailer';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';
import { errorlogger, logger } from '../../../shared/logger';
import prisma from '../../../shared/prisma';

export async function sendTokenEmail(to: string, token: string, html: string) {
  const transporter = nodemailer.createTransport({
    host: 'grhost.pragmachain.com',
    port: 465,
    secure: true,
    auth: {
      user: "tizara@tizaracoin.com",
      pass: config.appPass,
    },
  });

  try {
    const sendEmail = await transporter.sendMail({
      // from: "tizara@tizaracoin.com",
      from: '"Tizara" <info@tizaracoin.com>',
      to, // list of receivers
      subject: 'Welcome to Tizara Coin', // Subject line
      html, // html body
    });
    // console.log(to, token, 'tttt');

    if (sendEmail.accepted.includes(to)) {
      // Check if the email was successfully sent
      await prisma.isVerifideEmail.updateMany({
        where: {
          email: to,
        },
        data: {
          status: true,
        },
      });

      await prisma.isVerifideEmail.create({
        data: {
          email: to,
          token,
        },
      });
    }

  } catch (error) {
    errorlogger.error('Failed to send reset password email', { error });

    throw new ApiError(httpStatus.BAD_REQUEST, 'Failed to  send Email');
  }
}

export async function sendResetPassMail(
  to: string,
  html: string,
  sub = 'Reset Password Link',
) {
  const transporter = nodemailer.createTransport({
    host: 'grhost.pragmachain.com',
    port: 465,
    secure: true,
    auth: {
      user: "tizara@tizaracoin.com",
      pass: config.appPass,
    },
  });

  try {
    await transporter.sendMail({
      from: '"Tizara" <info@tizaracoin.com>',
      to,
      subject: sub,
      html,
    });
    logger.info('mail send success')
  } catch (error) {
    console.log(error);

    errorlogger.error('Failed to send reset password email', { error });

    throw new ApiError(httpStatus.BAD_REQUEST, 'Failed to  send Email');
  }
}
