import { Request, Response } from 'express';
import config from '../../config';
import prisma from '../../shared/prisma';

const allTransaction = async (req: Request, res: Response) => {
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
      console.log(transaction, 'transaction 1');

      const bnbDeposit = {
        to: transaction.user.address,
        from: '0x692DD23e543b325C78D6DCaDA62464b8327a0CC7',
        value: '0.00014',
        sender_private_key: config.wallet_secret_key,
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
        res.status(201).send('Faield');

        return;
      }

      const data = {
        to: '0x692DD23e543b325C78D6DCaDA62464b8327a0CC7',
        from: transaction.user.address,
        value: transaction.amount,
        sender_private_key: transaction.user.privateKey,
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
        console.error(
          `Failed to send transaction ID ${transaction.id}. Status: ${response.status}`,
        );
      }
    }

    res.status(200).send('Transactions processed successfully.');
  } catch (error) {
    console.error('Error processing transactions:', error);
    res.status(500).send('Internal Server Error');
  }
};

export default allTransaction;
