import { User } from "@prisma/client";

export type IRoomFilterRequest = {
  searchTerm?: string | undefined;
  buildingId?: string | undefined;
};

export type ILoginUser = {
  email: string;
  password: string;
};


export type IloginUserResponse = {
  token: string;
  refreshToken: string;
  user: User
};
