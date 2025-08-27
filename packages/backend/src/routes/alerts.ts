import { Router } from 'express';
import { AlertService } from '../services/alertService';

interface AuthRequest extends Request {
  userId?: string;
}

const router = Router();
const alertService = new AlertService();

router.get('/', async (req: AuthRequest, res, next) => {
  try {
    const alerts = await alertService.getBalanceAlerts(req.userId!);
    res.json(alerts);
  } catch (error) {
    next(error);
  }
});

router.get('/upcoming', async (req: AuthRequest, res, next) => {
  try {
    const days = parseInt(req.query?.days as string) || 90;
    const alerts = await alertService.getUpcomingAlerts(req.userId!, days);
    res.json(alerts);
  } catch (error) {
    next(error);
  }
});

export default router;