import httpStatus from 'http-status';
import nodemailer from 'nodemailer';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';

export async function sendEmail(
  to: string,
  html: string,
  sub = 'Reset Password Link',
) {
  const transporter = nodemailer.createTransport({
    host: 'mail.tizara.co',
    port: 465,
    secure: true,
    auth: {
      user: config.email,
      pass: config.appPass,
    },
  });

  try {
    await transporter.sendMail({
      from: config.email, // sender address
      to, // list of receivers
      subject: sub, // Subject line
      html, // html body
    });
  } catch (error) {
    console.log(error);

    throw new ApiError(httpStatus.BAD_REQUEST, 'Faield to  send Email');
  }
}
// MAIL_MAILER=smtp
// MAIL_HOST=mail.tizara.co
// MAIL_PORT=465
// MAIL_USERNAME=info@tizara.co
// MAIL_PASSWORD=xfkTHlTjWT(j
// MAIL_ENCRYPTION=ssl
