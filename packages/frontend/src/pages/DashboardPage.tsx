import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { useTheme } from '../contexts/ThemeContext';
import { Container, Card, Title, Subtitle, Grid, LoadingSkeleton } from '../styles/common';
import { api } from '../services/api';
import styled, { keyframes } from 'styled-components';
import { format } from 'date-fns';

const pulse = keyframes`
  0%, 100% { opacity: 1; }
  50% { opacity: 0.5; }
`;

const StatCard = styled(Card)`
  text-align: center;
  position: relative;
  overflow: hidden;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, ${props => props.theme?.colors?.primary || '#6366f1'}, ${props => props.theme?.colors?.success || '#10b981'});
  }
`;

const StatValue = styled.div<{ $color: string }>`
  font-size: 3rem;
  font-weight: 800;
  color: ${props => props.$color};
  margin: 1rem 0 0.5rem 0;
  line-height: 1;

  @media (max-width: 768px) {
    font-size: 2.25rem;
  }
`;

const StatLabel = styled.div<{ $color: string }>`
  font-size: 0.75rem;
  color: ${props => props.$color};
  text-transform: uppercase;
  letter-spacing: 0.1em;
  font-weight: 600;
  margin-bottom: 0.5rem;
`;

const StatSubtext = styled.div<{ $color: string }>`
  font-size: 0.875rem;
  color: ${props => props.$color};
  font-weight: 500;
`;

const AlertCard = styled(Card)<{ $borderColor: string; $bgColor: string }>`
  border-left: 4px solid ${props => props.$borderColor};
  background: ${props => props.$bgColor};
  margin-bottom: 0.75rem;
  transition: all 0.2s;
  
  &:hover {
    transform: translateX(4px);
  }

  &:last-child {
    margin-bottom: 0;
  }
`;

const AlertIcon = styled.div<{ $color: string }>`
  display: inline-flex;
  align-items: center;
  justify-content: center;
  width: 2rem;
  height: 2rem;
  border-radius: 50%;
  background: ${props => `${props.$color}20`};
  color: ${props => props.$color};
  font-size: 0.875rem;
  font-weight: 600;
  margin-right: 0.75rem;
  flex-shrink: 0;
`;

const AlertContent = styled.div`
  flex: 1;
`;

const AlertDate = styled.div`
  font-weight: 700;
  margin-bottom: 0.25rem;
  font-size: 0.875rem;
`;

const AlertMessage = styled.div<{ $color: string }>`
  color: ${props => props.$color};
  font-size: 0.875rem;
  line-height: 1.4;
`;

const TimeOffItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 1rem 0;
  border-bottom: 1px solid ${props => props.theme?.colors?.border || '#e5e7eb'};
  transition: all 0.2s;

  &:hover {
    background: ${props => `${props.theme?.colors?.primary || '#6366f1'}08`};
    margin: 0 -1.75rem;
    padding: 1rem 1.75rem;
    border-radius: 0.5rem;
  }

  &:last-child {
    border-bottom: none;
  }

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.5rem;
  }
`;

const TimeOffDetails = styled.div`
  display: flex;
  align-items: center;
  gap: 0.75rem;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: 0.25rem;
  }
`;

const TimeOffDates = styled.div`
  font-weight: 600;
  font-size: 0.9375rem;
`;

const TimeOffDescription = styled.div<{ $color: string }>`
  color: ${props => props.$color};
  font-size: 0.875rem;
`;

const TimeOffHours = styled.div<{ $color: string; $bgColor: string }>`
  color: ${props => props.$color};
  background: ${props => props.$bgColor};
  padding: 0.375rem 0.875rem;
  border-radius: 1rem;
  font-size: 0.875rem;
  font-weight: 600;
  white-space: nowrap;
`;

const WelcomeSection = styled.div`
  margin-bottom: 2rem;
`;

const WelcomeText = styled.p<{ $color: string }>`
  color: ${props => props.$color};
  font-size: 1.125rem;
  margin-bottom: 0.5rem;
  line-height: 1.6;
`;

const DateText = styled.p<{ $color: string }>`
  color: ${props => props.$color};
  font-size: 0.875rem;
  font-weight: 500;
`;

const EmptyState = styled.div`
  text-align: center;
  padding: 3rem 1rem;
`;

const EmptyStateIcon = styled.div<{ $color: string }>`
  font-size: 3rem;
  margin-bottom: 1rem;
  color: ${props => props.$color};
`;

const EmptyStateText = styled.p<{ $color: string }>`
  color: ${props => props.$color};
  font-size: 1rem;
  margin-bottom: 0.5rem;
`;

const EmptyStateSubtext = styled.p<{ $color: string }>`
  color: ${props => props.$color};
  font-size: 0.875rem;
`;

export function DashboardPage() {
  const { theme } = useTheme();
  const [config, setConfig] = useState<any>(null);
  const [currentBalance, setCurrentBalance] = useState(0);
  const [nextMonthBalance, setNextMonthBalance] = useState(0);
  const [upcomingTimeOff, setUpcomingTimeOff] = useState<any[]>([]);
  const [alerts, setAlerts] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [configRes, timeOffRes, alertsRes] = await Promise.all([
        api.get('/api/pto/configuration'),
        api.get('/api/time-off'),
        api.get('/api/alerts/upcoming?days=30')
      ]);

      setConfig(configRes.data);
      
      const today = new Date();
      const nextMonth = new Date(today);
      nextMonth.setMonth(nextMonth.getMonth() + 1);
      
      const [currentRes, nextMonthRes] = await Promise.all([
        api.get(`/api/projections/balance/${today.toISOString().split('T')[0]}`),
        api.get(`/api/projections/balance/${nextMonth.toISOString().split('T')[0]}`)
      ]);

      setCurrentBalance(currentRes.data.balance);
      setNextMonthBalance(nextMonthRes.data.balance);
      
      const upcoming = timeOffRes.data
        .filter((item: any) => new Date(item.start_date) >= today)
        .sort((a: any, b: any) => new Date(a.start_date).getTime() - new Date(b.start_date).getTime())
        .slice(0, 5);
      setUpcomingTimeOff(upcoming);
      
      setAlerts(alertsRes.data.slice(0, 3));
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const getAlertIcon = (type: string) => {
    switch (type) {
      case 'negative': return '⚠️';
      case 'low': return '📉';
      case 'max_reached': return '📈';
      default: return 'ℹ️';
    }
  };

  const getAlertColors = (type: string) => {
    switch (type) {
      case 'negative': 
        return { 
          border: theme.colors.error, 
          bg: `${theme.colors.error}08`,
          icon: theme.colors.error 
        };
      case 'low': 
        return { 
          border: theme.colors.warning, 
          bg: `${theme.colors.warning}08`,
          icon: theme.colors.warning 
        };
      case 'max_reached': 
        return { 
          border: theme.colors.success, 
          bg: `${theme.colors.success}08`,
          icon: theme.colors.success 
        };
      default: 
        return { 
          border: theme.colors.primary, 
          bg: `${theme.colors.primary}08`,
          icon: theme.colors.primary 
        };
    }
  };

  if (loading) {
    return (
      <Layout>
        <Container>
          <Title $theme={theme}>Dashboard</Title>
          <Grid $columns={3}>
            {[1, 2, 3].map((i) => (
              <Card key={i} $theme={theme}>
                <LoadingSkeleton $theme={theme} className="medium" />
                <LoadingSkeleton $theme={theme} style={{ margin: '1rem 0' }} />
                <LoadingSkeleton $theme={theme} />
              </Card>
            ))}
          </Grid>
          <Grid $columns={2}>
            {[1, 2].map((i) => (
              <Card key={i} $theme={theme}>
                <LoadingSkeleton $theme={theme} className="large" />
                {[1, 2, 3].map((j) => (
                  <LoadingSkeleton key={j} $theme={theme} style={{ margin: '1rem 0' }} />
                ))}
              </Card>
            ))}
          </Grid>
        </Container>
      </Layout>
    );
  }

  return (
    <Layout>
      <Container>
        <WelcomeSection>
          <Title $theme={theme}>Dashboard</Title>
          <WelcomeText $color={theme.colors.textSecondary}>
            Welcome back! Here's your PTO overview for today.
          </WelcomeText>
          <DateText $color={theme.colors.textSecondary}>
            {format(new Date(), 'EEEE, MMMM d, yyyy')}
          </DateText>
        </WelcomeSection>
        
        <Grid $columns={3} $gap="2rem">
          <StatCard $theme={theme}>
            <StatLabel $color={theme.colors.textSecondary}>Current Balance</StatLabel>
            <StatValue $color={theme.colors.primary}>{currentBalance.toFixed(1)}</StatValue>
            <StatSubtext $color={theme.colors.textSecondary}>PTO hours available</StatSubtext>
          </StatCard>
          
          <StatCard $theme={theme}>
            <StatLabel $color={theme.colors.textSecondary}>Next Month</StatLabel>
            <StatValue $color={theme.colors.success}>{nextMonthBalance.toFixed(1)}</StatValue>
            <StatSubtext $color={theme.colors.textSecondary}>
              {nextMonthBalance > currentBalance ? '+' : ''}{(nextMonthBalance - currentBalance).toFixed(1)} from accrual
            </StatSubtext>
          </StatCard>
          
          <StatCard $theme={theme}>
            <StatLabel $color={theme.colors.textSecondary}>Accrual Rate</StatLabel>
            <StatValue $color={theme.colors.secondary}>{config?.accrual_amount}</StatValue>
            <StatSubtext $color={theme.colors.textSecondary}>
              hours per {config?.accrual_frequency?.replace('ly', '')}
            </StatSubtext>
          </StatCard>
        </Grid>

        <Grid $columns={2} $gap="2rem" style={{ marginTop: '3rem' }}>
          <Card $theme={theme}>
            <Subtitle $theme={theme}>Upcoming Time Off</Subtitle>
            {upcomingTimeOff.length === 0 ? (
              <EmptyState>
                <EmptyStateIcon $color={theme.colors.textSecondary}>📅</EmptyStateIcon>
                <EmptyStateText $color={theme.colors.text}>No upcoming time off</EmptyStateText>
                <EmptyStateSubtext $color={theme.colors.textSecondary}>
                  Your schedule is clear!
                </EmptyStateSubtext>
              </EmptyState>
            ) : (
              upcomingTimeOff.map((item) => (
                <TimeOffItem key={item.id}>
                  <TimeOffDetails>
                    <TimeOffDates>
                      {format(new Date(item.start_date), 'MMM d')} - {format(new Date(item.end_date), 'MMM d')}
                    </TimeOffDates>
                    <TimeOffDescription $color={theme.colors.textSecondary}>
                      {item.description || 'No description'}
                    </TimeOffDescription>
                  </TimeOffDetails>
                  <TimeOffHours 
                    $color={theme.colors.primary}
                    $bgColor={`${theme.colors.primary}15`}
                  >
                    {item.hours}h
                  </TimeOffHours>
                </TimeOffItem>
              ))
            )}
          </Card>

          <Card $theme={theme}>
            <Subtitle $theme={theme}>Balance Alerts</Subtitle>
            {alerts.length === 0 ? (
              <EmptyState>
                <EmptyStateIcon $color={theme.colors.textSecondary}>✅</EmptyStateIcon>
                <EmptyStateText $color={theme.colors.text}>All good!</EmptyStateText>
                <EmptyStateSubtext $color={theme.colors.textSecondary}>
                  No balance alerts at this time
                </EmptyStateSubtext>
              </EmptyState>
            ) : (
              alerts.map((alert, index) => {
                const colors = getAlertColors(alert.type);
                return (
                  <AlertCard 
                    key={index} 
                    $theme={theme}
                    $borderColor={colors.border}
                    $bgColor={colors.bg}
                  >
                    <div style={{ display: 'flex', alignItems: 'flex-start' }}>
                      <AlertIcon $color={colors.icon}>
                        {getAlertIcon(alert.type)}
                      </AlertIcon>
                      <AlertContent>
                        <AlertDate>{format(new Date(alert.date), 'MMM d, yyyy')}</AlertDate>
                        <AlertMessage $color={theme.colors.textSecondary}>
                          {alert.message}
                        </AlertMessage>
                      </AlertContent>
                    </div>
                  </AlertCard>
                );
              })
            )}
          </Card>
        </Grid>
      </Container>
    </Layout>
  );
}