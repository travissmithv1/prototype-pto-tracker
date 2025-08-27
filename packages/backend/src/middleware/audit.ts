import { Request, Response, NextFunction } from 'express';
import { pool } from '../database';

interface AuthRequest extends Request {
  userId?: string;
}

export async function auditMiddleware(req: AuthRequest, res: Response, next: NextFunction) {
  const originalJson = res.json;
  const startTime = Date.now();

  res.json = function(data) {
    const responseTime = Date.now() - startTime;
    
    if (req.userId && ['POST', 'PUT', 'PATCH', 'DELETE'].includes(req.method)) {
      const logEntry = {
        userId: req.userId,
        method: req.method,
        path: req.path,
        responseTime,
        statusCode: res.statusCode,
      };

      pool.query(
        `INSERT INTO audit_log (user_id, table_name, action, new_values)
         VALUES ($1, $2, $3, $4)`,
        [req.userId, 'api_call', req.method, JSON.stringify(logEntry)]
      ).catch(() => {});
    }

    return originalJson.call(this, data);
  };

  next();
}