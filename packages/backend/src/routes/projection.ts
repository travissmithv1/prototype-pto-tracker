import { Router } from 'express';
import { pool } from '../database';
import { ProjectionService } from '../services/projectionService';

interface AuthRequest extends Request {
  userId?: string;
}

const router = Router();
const projectionService = new ProjectionService();

router.get('/balance/:date', async (req: AuthRequest, res, next) => {
  try {
    const { date } = req.params;
    const targetDate = new Date(date);

    if (isNaN(targetDate.getTime())) {
      return res.status(400).json({ error: 'Invalid date format' });
    }

    const balance = await projectionService.calculateBalanceOnDate(req.userId!, targetDate);
    res.json({ date, balance });
  } catch (error) {
    next(error);
  }
});

router.get('/year/:year', async (req: AuthRequest, res, next) => {
  try {
    const year = parseInt(req.params.year);

    if (isNaN(year) || year < new Date().getFullYear() || year > new Date().getFullYear() + 5) {
      return res.status(400).json({ error: 'Invalid year' });
    }

    const projections = await projectionService.getYearlyProjections(req.userId!, year);
    res.json(projections);
  } catch (error) {
    next(error);
  }
});

router.post('/check-availability', async (req: AuthRequest, res, next) => {
  try {
    const { startDate, endDate, hours } = req.body;

    if (!startDate || !endDate || !hours) {
      return res.status(400).json({ error: 'Start date, end date, and hours are required' });
    }

    const start = new Date(startDate);
    const end = new Date(endDate);

    if (start > end) {
      return res.status(400).json({ error: 'End date must be after start date' });
    }

    if (hours <= 0) {
      return res.status(400).json({ error: 'Hours must be positive' });
    }

    const result = await projectionService.canTakeTimeOff(req.userId!, start, end, hours);
    res.json(result);
  } catch (error) {
    next(error);
  }
});

export default router;