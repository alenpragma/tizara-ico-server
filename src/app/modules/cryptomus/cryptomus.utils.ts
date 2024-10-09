import axios from 'axios';
import httpStatus from 'http-status';
import config from '../../../config';
import ApiError from '../../../errors/ApiError';

export async function createPayment(paylode: any) {
  function generateUniqueOrderId() {
    const timestamp = Date.now(); // Current timestamp in milliseconds
    const randomNum = Math.floor(1000 + Math.random() * 9000); // Random 4-digit number
    return `${timestamp}${randomNum}`; // Combine timestamp and random number
  }

  const orderid = generateUniqueOrderId();

  const data = {
    price_amount: paylode.amount,
    price_currency: 'USD',
    pay_currency: 'USDTBSC',
    order_id: orderid,
    order_description: 'Payment for services',
    ipn_callback_url: 'https://api.tizara.co/api/v1/pay/ipn', // IPN callback URL for status updates
    success_url: 'https://official.tizaracoin.com/pay/success', // Redirect URL on successful payment
    cancel_url: 'https://official.tizaracoin.com/pay/cancel', // Redirect URL on payment cancellation
  };

  try {
    const response = await axios.post(
      'https://api.nowpayments.io/v1/invoice',
      data,
      {
        headers: {
          'x-api-key': config.now_payment_key,
          'Content-Type': 'application/json',
        },
      },
    );

    return response.data;
  } catch (error) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Error creating payment:');
  }
}
