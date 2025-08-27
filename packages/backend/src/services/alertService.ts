import { pool } from '../database';
import { ProjectionService } from './projectionService';
import { BalanceAlert } from '../types';

export class AlertService {
  private projectionService: ProjectionService;
  
  constructor() {
    this.projectionService = new ProjectionService();
  }

  async getBalanceAlerts(userId: string): Promise<BalanceAlert[]> {
    const alerts: BalanceAlert[] = [];
    const today = new Date();
    const endDate = new Date(today);
    endDate.setMonth(endDate.getMonth() + 6);
    
    const config = await this.getPTOConfiguration(userId);
    const lowThreshold = 40;
    const criticalThreshold = 16;
    
    let currentDate = new Date(today);
    currentDate.setDate(currentDate.getDate() + 1);
    
    while (currentDate <= endDate) {
      const balance = await this.projectionService.calculateBalanceOnDate(userId, currentDate);
      
      if (balance < 0) {
        alerts.push({
          date: new Date(currentDate),
          balance,
          type: 'negative',
          message: `PTO balance will be negative (${balance} hours)`
        });
      } else if (balance <= criticalThreshold) {
        alerts.push({
          date: new Date(currentDate),
          balance,
          type: 'low',
          message: `Critical: PTO balance will be very low (${balance} hours)`
        });
      } else if (balance <= lowThreshold) {
        alerts.push({
          date: new Date(currentDate),
          balance,
          type: 'low',
          message: `Warning: PTO balance will be low (${balance} hours)`
        });
      }
      
      if (config.maxBalance && balance >= config.maxBalance) {
        alerts.push({
          date: new Date(currentDate),
          balance,
          type: 'max_reached',
          message: `PTO balance at maximum (${balance} hours) - use it or lose it!`
        });
      }
      
      currentDate.setDate(currentDate.getDate() + 7);
    }
    
    return alerts;
  }

  async getUpcomingAlerts(userId: string, days: number): Promise<BalanceAlert[]> {
    const allAlerts = await this.getBalanceAlerts(userId);
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() + days);
    
    return allAlerts.filter(alert => alert.date <= cutoffDate);
  }

  private async getPTOConfiguration(userId: string) {
    const result = await pool.query(
      'SELECT * FROM pto_configurations WHERE user_id = $1',
      [userId]
    );
    
    if (result.rows.length === 0) {
      throw new Error('PTO configuration not found');
    }
    
    return {
      ...result.rows[0],
      currentBalance: parseFloat(result.rows[0].current_balance),
      accrualAmount: parseFloat(result.rows[0].accrual_amount),
      maxBalance: result.rows[0].max_balance ? parseFloat(result.rows[0].max_balance) : null
    };
  }
}