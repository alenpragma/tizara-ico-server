import { NextFunction } from 'express';

export const test = (req: Request, res: Response, next: NextFunction) => {
  console.log('test middleware');
  next(); // Ensure you call next() to pass control to the next middleware or route handler
};
