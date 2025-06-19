
export function generateRandomNode(): string {
  const prefix = 'T';
  const randomString =
    Math.random().toString(36).substring(2, 5) +
    Math.random().toString(36).substring(2, 5);
  return prefix + randomString.toUpperCase();
}

export const PaymnetAndStakeUtils = {
  generateRandomNode,
};
