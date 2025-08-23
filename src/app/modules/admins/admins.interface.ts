import { Admin } from "@prisma/client";

export type IFilterRequest = {
  searchTerm?: string | undefined;
  userId?: string | undefined;
};

export type IloginAdminResponse = {
  token: string;
  refreshToken: string;
  user: Admin
};