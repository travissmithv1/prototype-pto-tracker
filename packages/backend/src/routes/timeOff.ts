import { Router } from 'express';
import { pool } from '../database';

interface AuthRequest extends Request {
  userId?: string;
}

const router = Router();

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const result = await pool.query(
      `SELECT id, start_date, end_date, hours, status, description, created_at, updated_at
       FROM scheduled_time_off 
       WHERE user_id = $1
       ORDER BY start_date ASC`,
      [req.userId]
    );

    res.json(result.rows);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req: AuthRequest, res, next) => {
  try {
    const { startDate, endDate, hours, status, description } = req.body;

    if (!startDate || !endDate || !hours) {
      return res.status(400).json({ error: 'Start date, end date, and hours are required' });
    }

    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ error: 'End date must be after start date' });
    }

    if (hours <= 0) {
      return res.status(400).json({ error: 'Hours must be positive' });
    }

    const result = await pool.query(
      `INSERT INTO scheduled_time_off (user_id, start_date, end_date, hours, status, description)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING id, start_date, end_date, hours, status, description, created_at`,
      [req.userId, startDate, endDate, hours, status || 'planned', description]
    );

    res.status(201).json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;
    const { startDate, endDate, hours, status, description } = req.body;

    if (new Date(startDate) > new Date(endDate)) {
      return res.status(400).json({ error: 'End date must be after start date' });
    }

    if (hours <= 0) {
      return res.status(400).json({ error: 'Hours must be positive' });
    }

    const result = await pool.query(
      `UPDATE scheduled_time_off 
       SET start_date = $1, end_date = $2, hours = $3, status = $4, description = $5, updated_at = NOW()
       WHERE id = $6 AND user_id = $7
       RETURNING id, start_date, end_date, hours, status, description, updated_at`,
      [startDate, endDate, hours, status, description, id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Time off entry not found' });
    }

    res.json(result.rows[0]);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req: AuthRequest, res, next) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'DELETE FROM scheduled_time_off WHERE id = $1 AND user_id = $2 RETURNING id',
      [id, req.userId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Time off entry not found' });
    }

    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;