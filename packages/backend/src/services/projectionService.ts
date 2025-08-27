import { pool } from '../database';
import { PTOConfiguration, ScheduledTimeOff } from '../types';

export class ProjectionService {
  async calculateBalanceOnDate(userId: string, targetDate: Date): Promise<number> {
    const config = await this.getPTOConfiguration(userId);
    const timeOffEntries = await this.getScheduledTimeOff(userId);
    
    const now = new Date();
    let balance = config.currentBalance;
    
    const accrualDates = this.calculateAccrualDates(now, targetDate, config.accrualFrequency);
    const accrualTotal = accrualDates.length * config.accrualAmount;
    balance += accrualTotal;
    
    if (config.maxBalance && balance > config.maxBalance) {
      balance = config.maxBalance;
    }
    
    const usedHours = timeOffEntries
      .filter(entry => {
        const start = new Date(entry.start_date);
        return start >= now && start <= targetDate;
      })
      .reduce((total, entry) => total + parseFloat(entry.hours), 0);
    
    balance -= usedHours;
    
    return Math.round(balance * 100) / 100;
  }

  async canTakeTimeOff(userId: string, startDate: Date, endDate: Date, hours: number) {
    const balanceAtStart = await this.calculateBalanceOnDate(userId, startDate);
    const canTake = balanceAtStart >= hours;
    const balanceAfter = balanceAtStart - hours;
    
    return {
      canTake,
      balanceAtStart,
      balanceAfter,
      message: canTake 
        ? `You have sufficient PTO for this request` 
        : `Insufficient PTO. You will have ${balanceAtStart} hours available on ${startDate.toDateString()}`
    };
  }

  async getYearlyProjections(userId: string, year: number) {
    const projections = [];
    const startDate = new Date(year, 0, 1);
    const endDate = new Date(year, 11, 31);
    
    for (let month = 0; month < 12; month++) {
      const monthEnd = new Date(year, month + 1, 0);
      const balance = await this.calculateBalanceOnDate(userId, monthEnd);
      projections.push({
        date: monthEnd.toISOString().split('T')[0],
        month: monthEnd.toLocaleString('default', { month: 'long' }),
        balance
      });
    }
    
    return projections;
  }

  private async getPTOConfiguration(userId: string): Promise<PTOConfiguration> {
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
      accrualFrequency: result.rows[0].accrual_frequency,
      maxBalance: result.rows[0].max_balance ? parseFloat(result.rows[0].max_balance) : undefined
    };
  }

  private async getScheduledTimeOff(userId: string): Promise<ScheduledTimeOff[]> {
    const result = await pool.query(
      'SELECT * FROM scheduled_time_off WHERE user_id = $1 ORDER BY start_date',
      [userId]
    );
    
    return result.rows;
  }

  private calculateAccrualDates(startDate: Date, endDate: Date, frequency: string): Date[] {
    const dates: Date[] = [];
    const current = new Date(startDate);
    const maxIterations = 10000;
    let iterations = 0;
    
    while (current <= endDate && iterations < maxIterations) {
      iterations++;
      
      switch (frequency) {
        case 'weekly':
          current.setDate(current.getDate() + 7);
          break;
        case 'biweekly':
          current.setDate(current.getDate() + 14);
          break;
        case 'monthly':
          current.setMonth(current.getMonth() + 1);
          break;
        case 'annually':
          current.setFullYear(current.getFullYear() + 1);
          break;
        default:
          return dates;
      }
      
      if (current <= endDate) {
        dates.push(new Date(current));
      }
    }
    
    return dates;
  }
}