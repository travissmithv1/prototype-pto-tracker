import { Request, Response, NextFunction } from 'express';

export function errorHandler(err: Error, _req: Request, res: Response, _next: NextFunction) {
  console.error('Error:', err.message);
  console.error('Stack:', err.stack);

  if (err.message.includes('duplicate key')) {
    return res.status(409).json({ error: 'Resource already exists' });
  }

  if (err.message.includes('violates check constraint')) {
    return res.status(400).json({ error: 'Invalid data provided' });
  }

  res.status(500).json({ error: 'Internal server error' });
}