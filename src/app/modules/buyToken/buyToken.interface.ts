export type IFilterRequest = {
  searchTerm?: string;
};
export type IBuyTokenFilterRequest = {
  searchTerm?: string | undefined;

  coinPrice?: string | undefined;
  totalPrice?: string | undefined;
  coinAmount?: string | undefined;
  userId?: string | undefined;
};
