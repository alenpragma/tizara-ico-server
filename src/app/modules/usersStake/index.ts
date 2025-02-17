import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import prisma from '../../../shared/prisma';

export type StakePlan = {
  id: string;
  userId: string;
  stakeAmount: number;
  wallet: string;
  planId?: string;
  planName: string;
  duration: string;
  dailyRoy: number;
  apy: number;
  createdAt: Date;
};
const craesdrestak = async (paylode: StakePlan): Promise<any> => {
  console.log(paylode);

  const data = {
    userId: paylode.id,
    stakeAmount: paylode.stakeAmount,
    wallet: 'Native wallet',
    planId: paylode.planId,
    planName: '',
    duration: '',
    dailyRoy: 0,
    apy: 0,
  };

  if (!data.planId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Plan ID is required');
  }

  const [stakingUser, userPlan] = await Promise.all([
    prisma.user.findUnique({
      where: { id: paylode.id },
    }),
    prisma.stakeCoinPlan.findUniqueOrThrow({
      where: { id: data.planId },
    }),
  ]);
  console.log(stakingUser);

  if (!stakingUser) {
    throw new ApiError(httpStatus.BAD_GATEWAY, 'User not found');
  }

  const toalRoi = (paylode.stakeAmount / 100) * userPlan.apy;
  const dailyRoy = toalRoi / Number(userPlan.duration);

  data.planName = userPlan.planName;
  data.duration = userPlan.duration;
  data.dailyRoy = Number(dailyRoy.toFixed(2));
  data.apy = userPlan.apy;
  // data.createdAt = new Date();
  // data.createdAt.setDate(data.createdAt.getDate() - 75);

  delete data.planId;

  // const res = await prisma.userStakeLogs.create({
  //   data: {
  //     ...data,
  //   },
  // });

  const w = await prisma.wallet.update({
    where: {
      userId: paylode.id,
    },
    data: {
      newIcoWallet: 0,
      stakeWallet: 84661,
    },
  });

  return w;
};

export const ManualStake = {
  craesdrestak,
};

// product tion stake data

// "id": "03b3d788-4ce6-4b9c-a161-31932d6bdfc2",
// "planName": "Jupiter",
// "duration": "365",
// "minimum": 3000,
// "apy": 20,
// "status": "ACTIVE",
// "createdAt": "2024-06-30T18:13:30.743Z",
// "updatedAt": "2024-06-30T18:13:30.743Z"
