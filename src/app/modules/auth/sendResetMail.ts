import httpStatus from 'http-status';
import nodemailer from 'nodemailer';
import ApiError from '../../../errors/ApiError';

export async function sendEmail(to: string, html: string) {
  const transporter = nodemailer.createTransport({
    host: 'mail.bizeglobal.com',
    port: 587,
    secure: false,
    auth: {
      user: 'info@bizeglobal.com',
      pass: '6gtmQFpL82',
    },
  });

  try {
    const info = await transporter.sendMail({
      from: 'info@bizeglobal.com',
      to,
      subject: 'Reset Password Link',
      html,
    });

    console.log('Message sent: %s', info.messageId);
  } catch (error) {
    console.log(error);

    throw new ApiError(httpStatus.BAD_REQUEST, 'Faield to  send Email');
  }
}
