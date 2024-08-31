import config from '../../config';
import { errorlogger, logger } from '../../shared/logger';
import prisma from '../../shared/prisma';

const allTransaction = async () => {
  // console.log(req.body);

  try {
    // Fetch all pending deposit transactions
    const allDepositTransactions = await prisma.depositRequest.findMany({
      where: {
        isAdminUpdate: false,
      },
      include: {
        user: {
          select: {
            address: true,
            privateKey: true,
          },
        },
      },
    });
    // console.log(allDepositTransactions, 'allDepositTransactions');

    for (const transaction of allDepositTransactions) {
      const bnbDeposit = {
        to: transaction.user.address,
        from: '0x0133c9c6aAf0c347AeD5c14C0613e05596901EB3',
        value: '0.00014',
        sender_private_key: config.wallet_secret_key,
        jwt_token: config.jwt_token,
        domain_name: 'api.tizara.co',
        secret_key: config.secret_key,
      };

      // console.log(bnbDeposit, 'bnbDeposit data');

      // Uncomment if you want to send BNB transaction
      const sendBnb = await fetch(
        'https://web3.blockmaster.info/api/send-transaction',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(bnbDeposit),
        },
      );
      // console.log(sendBnb.status, 'sendBnb');

      if (sendBnb.status != 200) {
        errorlogger.error('faield deposit trx fee');

        return;
      }

      const data = {
        to: '0x0133c9c6aAf0c347AeD5c14C0613e05596901EB3',
        from: transaction.user.address,
        value: transaction.amount,
        sender_private_key: transaction.user.privateKey,

        jwt_token: config.jwt_token,
        domain_name: 'api.tizara.co',
        secret_key: config.secret_key,
      };
      // console.log(data, 'for admin');

      const response = await fetch(
        'https://web3.blockmaster.info/api/send-usdt-transaction',
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
          },
          body: JSON.stringify(data),
        },
      );

      if (response.status === 200) {
        // console.log('updating status');

        await prisma.depositRequest.update({
          where: {
            id: transaction.id,
          },
          data: {
            isAdminUpdate: true,
          },
        });
      } else {
        errorlogger.error(
          `Failed to send transaction ID ${transaction.id}. Status: ${response.status}`,
        );
      }
    }
    logger.info('Transactions processed successfully');
  } catch (error) {
    logger.error('Error processing transactions:', error);
  }
};

export default allTransaction;
