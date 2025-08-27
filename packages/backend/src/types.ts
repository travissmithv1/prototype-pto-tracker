export interface User {
  id: string;
  email: string;
  passwordHash: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface PTOConfiguration {
  id: string;
  userId: string;
  currentBalance: number;
  accrualAmount: number;
  accrualFrequency: 'weekly' | 'biweekly' | 'monthly' | 'annually';
  maxBalance?: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface ScheduledTimeOff {
  id: string;
  userId: string;
  startDate: Date;
  endDate: Date;
  hours: number;
  status: 'planned' | 'approved' | 'taken';
  description?: string;
  createdAt: Date;
  updatedAt: Date;
}

export interface ProjectedBalance {
  id: string;
  userId: string;
  date: Date;
  projectedBalance: number;
  calculatedAt: Date;
}

export interface BalanceAlert {
  date: Date;
  balance: number;
  type: 'low' | 'negative' | 'max_reached';
  message: string;
}

export interface AuthRequest extends Express.Request {
  userId?: string;
}