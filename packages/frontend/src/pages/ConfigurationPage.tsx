import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { useTheme } from '../contexts/ThemeContext';
import { Container, Card, Title, Input, Button, Label, FormGroup, Select, SuccessMessage, ErrorMessage } from '../styles/common';
import { api } from '../services/api';

export function ConfigurationPage() {
  const { theme } = useTheme();
  const [config, setConfig] = useState({
    currentBalance: 0,
    accrualAmount: 0,
    accrualFrequency: 'monthly',
    maxBalance: ''
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadConfiguration();
  }, []);

  const loadConfiguration = async () => {
    try {
      const response = await api.get('/api/pto/configuration');
      setConfig({
        currentBalance: response.data.current_balance,
        accrualAmount: response.data.accrual_amount,
        accrualFrequency: response.data.accrual_frequency,
        maxBalance: response.data.max_balance || ''
      });
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage('');
    setError('');
    setSaving(true);

    try {
      await api.put('/api/pto/configuration', {
        currentBalance: Number(config.currentBalance),
        accrualAmount: Number(config.accrualAmount),
        accrualFrequency: config.accrualFrequency,
        maxBalance: config.maxBalance ? Number(config.maxBalance) : null
      });
      setMessage('Configuration saved successfully');
    } catch (err) {
      setError('Failed to save configuration');
    } finally {
      setSaving(false);
    }
  };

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
        <Title $theme={theme}>PTO Configuration</Title>
        <Card $theme={theme}>
          <form onSubmit={handleSave}>
            <FormGroup>
              <Label $theme={theme}>Current Balance (hours)</Label>
              <Input
                $theme={theme}
                type="number"
                step="0.5"
                min="0"
                value={config.currentBalance}
                onChange={(e) => setConfig({ ...config, currentBalance: Number(e.target.value) })}
                required
              />
            </FormGroup>
            
            <FormGroup>
              <Label $theme={theme}>Accrual Amount (hours)</Label>
              <Input
                $theme={theme}
                type="number"
                step="0.5"
                min="0"
                value={config.accrualAmount}
                onChange={(e) => setConfig({ ...config, accrualAmount: Number(e.target.value) })}
                required
              />
            </FormGroup>
            
            <FormGroup>
              <Label $theme={theme}>Accrual Frequency</Label>
              <Select
                $theme={theme}
                value={config.accrualFrequency}
                onChange={(e) => setConfig({ ...config, accrualFrequency: e.target.value })}
              >
                <option value="weekly">Weekly</option>
                <option value="biweekly">Bi-weekly</option>
                <option value="monthly">Monthly</option>
                <option value="annually">Annually</option>
              </Select>
            </FormGroup>
            
            <FormGroup>
              <Label $theme={theme}>Maximum Balance (hours, optional)</Label>
              <Input
                $theme={theme}
                type="number"
                step="0.5"
                min="0"
                value={config.maxBalance}
                onChange={(e) => setConfig({ ...config, maxBalance: e.target.value })}
                placeholder="Leave blank for no maximum"
              />
            </FormGroup>
            
            {message && <SuccessMessage $theme={theme}>{message}</SuccessMessage>}
            {error && <ErrorMessage $theme={theme}>{error}</ErrorMessage>}
            
            <Button $theme={theme} type="submit" disabled={saving}>
              {saving ? 'Saving...' : 'Save Configuration'}
            </Button>
          </form>
        </Card>
      </Container>
    </Layout>
  );
}