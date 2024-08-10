import { Request, Response } from 'express';
import prisma from '../../shared/prisma';

const allTransaction = async (req: Request, res: Response) => {
  console.log(req.body);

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
    console.log(allDepositTransactions, 'allDepositTransactions');

    for (const transaction of allDepositTransactions) {
      console.log(transaction, 'transaction 1');

      const bnbDeposit = {
        to: transaction.user.address,
        from: '0x9800887370a76fd02Ceb43b06099741393cEEE5d',
        value: '0.00014',
        sender_private_key: transaction.user.privateKey,
      };

      // Uncomment if you want to send BNB transaction
      // const sendBnb = await fetch(
      //   'https://web3.blockmaster.info/api/send-transaction',
      //   {
      //     method: 'POST',
      //     headers: {
      //       'Content-Type': 'application/json',
      //     },
      //     body: JSON.stringify(bnbDeposit),
      //   },
      // );

      // if (sendBnb.status != 200) {
      //   return;
      // }

      const data = {
        to: '0x9800887370a76fd02Ceb43b06099741393cEEE5d',
        from: transaction.user.address,
        value: transaction.amount,
        sender_private_key:
          'cbafb9b5399759e6695869d1080c34eed98179d7f45914a4640d93f556637eec',
      };
      console.log(data, 'for admin');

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
        console.log('updating status');

        const updateStatus = await prisma.depositRequest.update({
          where: {
            id: transaction.id,
          },
          data: {
            isAdminUpdate: true,
          },
        });
        console.log(updateStatus, 'updateStatus  11111');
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
