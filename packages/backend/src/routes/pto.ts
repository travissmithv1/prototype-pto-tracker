import { Router } from 'express';
import { pool } from '../database';

interface AuthRequest extends Request {
  userId?: string;
}

const router = Router();

router.get('/configuration', async (req: AuthRequest, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, user_id, current_balance, accrual_amount, accrual_frequency, max_balance, created_at, updated_at
       FROM pto_configurations WHERE user_id = $1`,
      [req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'PTO configuration not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/configuration', async (req: AuthRequest, res, next) => {
  try {
    const { currentBalance, accrualAmount, accrualFrequency, maxBalance } = req.body;

    if (currentBalance < 0 || accrualAmount < 0) {
      return res.status(400).json({ error: 'Balances cannot be negative' });
    }

    if (maxBalance && maxBalance < currentBalance) {
      return res.status(400).json({ error: 'Max balance cannot be less than current balance' });
    }

    const result = await pool.query(
      `UPDATE pto_configurations 
       SET current_balance = $1, accrual_amount = $2, accrual_frequency = $3, max_balance = $4, updated_at = NOW()
       WHERE user_id = $5
       RETURNING id, user_id, current_balance, accrual_amount, accrual_frequency, max_balance, updated_at`,
      [currentBalance, accrualAmount, accrualFrequency, maxBalance, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'PTO configuration not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

export default router;