import httpStatus from 'http-status';
import ApiError from '../../../errors/ApiError';
import { logger } from '../../../shared/logger';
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
    wallet: 'Native',
    planId: paylode.planId,
    planName: '',
    duration: '',
    dailyRoy: 0,
    apy: 0,
    createdAt: new Date('2024-11-20T15:45:13.962Z'),
  };

  if (!data.planId) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Plan ID is required');
  }

  const [userPlan, stakingUser] = await Promise.all([
    prisma.stakeCoinPlan.findUnique({
      where: { id: data.planId },
    }),
    prisma.user.findUnique({
      where: { id: paylode.id },
    }),
  ]);

  if (!userPlan) {
    throw new ApiError(httpStatus.BAD_REQUEST, 'Staking plan not found');
  }

  if (!stakingUser) {
    throw new ApiError(httpStatus.BAD_GATEWAY, 'User not found');
  }

  const yearlyRoy = (paylode.stakeAmount / 100) * userPlan.apy;
  const dailyRoy = yearlyRoy / 365;

  data.planName = userPlan.planName;
  data.duration = userPlan.duration;
  data.dailyRoy = Number(dailyRoy.toFixed(2));
  data.apy = userPlan.apy;

  logger.info(` ${stakingUser.email}: ${data.stakeAmount}`);

  const res = await prisma.userStake.create({
    data: {
      userId: data.userId,
      planName: data.planName,
      duration: data.duration,
      wallet: 'Native',
      apy: data.apy,
      stakeAmount: data.stakeAmount,
      dailyRoy: data.dailyRoy,
      createdAt: data.createdAt,
      updatedAt: data.createdAt,
    },
  });

  return res;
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
