import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { useTheme } from '../contexts/ThemeContext';
import { Container, Card, Title, Subtitle, Input, Button, Label, FormGroup, FlexRow, SuccessMessage, ErrorMessage } from '../styles/common';
import { api } from '../services/api';
import { format } from 'date-fns';
import styled from 'styled-components';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

const ChartCard = styled(Card)`
  margin-bottom: 2rem;
`;

const CheckerCard = styled(Card)`
  margin-bottom: 2rem;
`;

const ProjectionResult = styled.div<{ $bgColor: string; $borderColor: string }>`
  background: ${props => props.$bgColor};
  border: 1px solid ${props => props.$borderColor};
  padding: 1rem;
  border-radius: 0.375rem;
  margin-top: 1rem;
`;

const ResultTitle = styled.div<{ $color: string }>`
  font-weight: 600;
  color: ${props => props.$color};
  margin-bottom: 0.5rem;
`;

const ResultText = styled.div<{ $color: string }>`
  color: ${props => props.$color};
`;

export function ProjectionsPage() {
  const { theme } = useTheme();
  const [yearProjections, setYearProjections] = useState<any[]>([]);
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());
  const [checkData, setCheckData] = useState({
    startDate: '',
    endDate: '',
    hours: ''
  });
  const [checkResult, setCheckResult] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  useEffect(() => {
    loadProjections();
  }, [selectedYear]);

  const loadProjections = async () => {
    try {
      const response = await api.get(`/api/projections/year/${selectedYear}`);
      const chartData = response.data.map((item: any) => ({
        month: item.month.substring(0, 3),
        balance: item.balance,
        date: item.date
      }));
      setYearProjections(chartData);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleCheck = async (e: React.FormEvent) => {
    e.preventDefault();
    setChecking(true);
    setCheckResult(null);

    try {
      const response = await api.post('/api/projections/check-availability', {
        startDate: checkData.startDate,
        endDate: checkData.endDate,
        hours: Number(checkData.hours)
      });
      setCheckResult(response.data);
    } catch (error) {
    } finally {
      setChecking(false);
    }
  };

  const currentYear = new Date().getFullYear();
  const years = Array.from({ length: 5 }, (_, i) => currentYear + i);

  if (loading) {
    return (
      <Layout>
        <Container>
          <Title $theme={theme}>Loading...</Title>
        </Container>
      </Layout>
    );
  }

  return (
    <Layout>
      <Container>
        <Title $theme={theme}>PTO Projections</Title>

        <CheckerCard $theme={theme}>
          <Subtitle $theme={theme}>Check Time Off Availability</Subtitle>
          <form onSubmit={handleCheck}>
            <FlexRow>
              <FormGroup style={{ flex: 1 }}>
                <Label $theme={theme}>Start Date</Label>
                <Input
                  $theme={theme}
                  type="date"
                  value={checkData.startDate}
                  onChange={(e) => setCheckData({ ...checkData, startDate: e.target.value })}
                  required
                />
              </FormGroup>
              
              <FormGroup style={{ flex: 1 }}>
                <Label $theme={theme}>End Date</Label>
                <Input
                  $theme={theme}
                  type="date"
                  value={checkData.endDate}
                  onChange={(e) => setCheckData({ ...checkData, endDate: e.target.value })}
                  required
                />
              </FormGroup>
              
              <FormGroup style={{ flex: 1 }}>
                <Label $theme={theme}>Hours Needed</Label>
                <Input
                  $theme={theme}
                  type="number"
                  step="0.5"
                  min="0.5"
                  value={checkData.hours}
                  onChange={(e) => setCheckData({ ...checkData, hours: e.target.value })}
                  required
                />
              </FormGroup>
            </FlexRow>
            
            <Button $theme={theme} type="submit" disabled={checking} style={{ marginTop: '0.5rem' }}>
              {checking ? '⏳ Checking...' : '🔍 Check Availability'}
            </Button>
          </form>

          {checkResult && (
            <ProjectionResult
              $bgColor={checkResult.canTake ? `${theme.colors.success}10` : `${theme.colors.error}10`}
              $borderColor={checkResult.canTake ? theme.colors.success : theme.colors.error}
            >
              <ResultTitle $color={checkResult.canTake ? theme.colors.success : theme.colors.error}>
                {checkResult.canTake ? '✓ You can take this time off' : '✗ Insufficient PTO balance'}
              </ResultTitle>
              <ResultText $color={theme.colors.text}>
                Balance on start date: {checkResult.balanceAtStart.toFixed(1)} hours
              </ResultText>
              <ResultText $color={theme.colors.text}>
                Balance after time off: {checkResult.balanceAfter.toFixed(1)} hours
              </ResultText>
              <ResultText $color={theme.colors.textSecondary} style={{ marginTop: '0.5rem' }}>
                {checkResult.message}
              </ResultText>
            </ProjectionResult>
          )}
        </CheckerCard>

        <ChartCard $theme={theme}>
          <FlexRow>
            <Subtitle $theme={theme}>Balance Projection</Subtitle>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(Number(e.target.value))}
              style={{
                padding: '0.5rem',
                borderRadius: '0.375rem',
                border: `1px solid ${theme.colors.border}`,
                background: theme.colors.background,
                color: theme.colors.text
              }}
            >
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </FlexRow>
          
          <ResponsiveContainer width="100%" height={400}>
            <LineChart 
              data={yearProjections} 
              margin={{ 
                top: 20, 
                right: window.innerWidth < 768 ? 10 : 30, 
                left: window.innerWidth < 768 ? 10 : 20, 
                bottom: 20 
              }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={theme.colors.border} opacity={0.3} />
              <XAxis 
                dataKey="month" 
                stroke={theme.colors.textSecondary}
                fontSize={window.innerWidth < 768 ? 12 : 14}
                tick={{ fill: theme.colors.textSecondary }}
              />
              <YAxis 
                stroke={theme.colors.textSecondary}
                fontSize={window.innerWidth < 768 ? 12 : 14}
                tick={{ fill: theme.colors.textSecondary }}
                width={window.innerWidth < 768 ? 40 : 60}
              />
              <Tooltip 
                contentStyle={{
                  backgroundColor: theme.colors.surface,
                  border: `2px solid ${theme.colors.border}`,
                  borderRadius: '0.75rem',
                  boxShadow: theme.mode === 'light' 
                    ? '0 10px 25px -3px rgba(0, 0, 0, 0.1)' 
                    : '0 10px 25px -3px rgba(0, 0, 0, 0.4)',
                  fontSize: '0.875rem'
                }}
                labelStyle={{ color: theme.colors.text, fontWeight: '600' }}
                formatter={(value: number) => [`${value.toFixed(1)} hours`, 'PTO Balance']}
                labelFormatter={(label) => `${label} ${selectedYear}`}
              />
              <ReferenceLine 
                y={0} 
                stroke={theme.colors.error} 
                strokeDasharray="5 5" 
                strokeWidth={2}
                label={{ 
                  value: "Zero Balance", 
                  fill: theme.colors.error, 
                  fontSize: window.innerWidth < 768 ? 10 : 12,
                  position: "insideTopRight"
                }}
              />
              <ReferenceLine 
                y={40} 
                stroke={theme.colors.warning} 
                strokeDasharray="5 5" 
                strokeWidth={2}
                label={{ 
                  value: "Low Balance", 
                  fill: theme.colors.warning, 
                  fontSize: window.innerWidth < 768 ? 10 : 12,
                  position: "insideTopRight"
                }}
              />
              <Line 
                type="monotone" 
                dataKey="balance" 
                stroke={theme.colors.primary} 
                strokeWidth={3}
                dot={{ 
                  fill: theme.colors.primary, 
                  stroke: theme.colors.background, 
                  strokeWidth: 2, 
                  r: window.innerWidth < 768 ? 3 : 5 
                }}
                activeDot={{ 
                  r: window.innerWidth < 768 ? 6 : 8, 
                  stroke: theme.colors.primary,
                  strokeWidth: 2,
                  fill: theme.colors.background
                }}
              />
            </LineChart>
          </ResponsiveContainer>
        </ChartCard>
      </Container>
    </Layout>
  );
}