import { useState, useEffect } from 'react';
import { Layout } from '../components/Layout';
import { useTheme } from '../contexts/ThemeContext';
import { Container, Card, Title, Subtitle, Input, Button, Label, FormGroup, FlexRow, Select } from '../styles/common';
import { api } from '../services/api';
import { format } from 'date-fns';
import styled from 'styled-components';

const TimeOffList = styled.div`
  margin-top: 2rem;
`;

const TimeOffItem = styled(Card)`
  margin-bottom: 1rem;
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const TimeOffDetails = styled.div``;

const TimeOffDates = styled.div`
  font-weight: 600;
  margin-bottom: 0.25rem;
`;

const TimeOffInfo = styled.div<{ $color: string }>`
  color: ${props => props.$color};
  font-size: 0.875rem;
`;

const StatusBadge = styled.span<{ $bgColor: string; $textColor: string }>`
  background: ${props => props.$bgColor};
  color: ${props => props.$textColor};
  padding: 0.25rem 0.75rem;
  border-radius: 1rem;
  font-size: 0.75rem;
  font-weight: 600;
  text-transform: uppercase;
`;

const ActionButtons = styled.div`
  display: flex;
  gap: 0.5rem;
`;

export function TimeOffPage() {
  const { theme } = useTheme();
  const [timeOffList, setTimeOffList] = useState<any[]>([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [formData, setFormData] = useState({
    startDate: '',
    endDate: '',
    hours: '',
    status: 'planned',
    description: ''
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadTimeOff();
  }, []);

  const loadTimeOff = async () => {
    try {
      const response = await api.get('/api/time-off');
      setTimeOffList(response.data);
    } catch (error) {
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      if (editingId) {
        await api.put(`/api/time-off/${editingId}`, formData);
      } else {
        await api.post('/api/time-off', formData);
      }
      loadTimeOff();
      resetForm();
    } catch (error) {
    }
  };

  const handleEdit = (item: any) => {
    setFormData({
      startDate: item.start_date.split('T')[0],
      endDate: item.end_date.split('T')[0],
      hours: item.hours,
      status: item.status,
      description: item.description || ''
    });
    setEditingId(item.id);
    setShowForm(true);
  };

  const handleDelete = async (id: string) => {
    if (confirm('Are you sure you want to delete this time off entry?')) {
      try {
        await api.delete(`/api/time-off/${id}`);
        loadTimeOff();
      } catch (error) {
      }
    }
  };

  const resetForm = () => {
    setFormData({
      startDate: '',
      endDate: '',
      hours: '',
      status: 'planned',
      description: ''
    });
    setEditingId(null);
    setShowForm(false);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'approved': return theme.colors.success;
      case 'taken': return theme.colors.secondary;
      default: return theme.colors.warning;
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
        <FlexRow $justify="space-between" $wrap>
          <Title $theme={theme}>Time Off</Title>
          <Button 
            $theme={theme} 
            $variant={showForm ? 'secondary' : 'primary'}
            onClick={() => setShowForm(!showForm)}
          >
            {showForm ? '✕ Cancel' : '+ Add Time Off'}
          </Button>
        </FlexRow>

        {showForm && (
          <Card $theme={theme}>
            <Subtitle $theme={theme}>{editingId ? 'Edit' : 'Add'} Time Off</Subtitle>
            <form onSubmit={handleSubmit}>
              <FlexRow>
                <FormGroup style={{ flex: 1 }}>
                  <Label $theme={theme}>Start Date</Label>
                  <Input
                    $theme={theme}
                    type="date"
                    value={formData.startDate}
                    onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                    required
                  />
                </FormGroup>
                
                <FormGroup style={{ flex: 1 }}>
                  <Label $theme={theme}>End Date</Label>
                  <Input
                    $theme={theme}
                    type="date"
                    value={formData.endDate}
                    onChange={(e) => setFormData({ ...formData, endDate: e.target.value })}
                    required
                  />
                </FormGroup>
              </FlexRow>

              <FlexRow>
                <FormGroup style={{ flex: 1 }}>
                  <Label $theme={theme}>Hours</Label>
                  <Input
                    $theme={theme}
                    type="number"
                    step="0.5"
                    min="0.5"
                    value={formData.hours}
                    onChange={(e) => setFormData({ ...formData, hours: e.target.value })}
                    required
                  />
                </FormGroup>
                
                <FormGroup style={{ flex: 1 }}>
                  <Label $theme={theme}>Status</Label>
                  <Select
                    $theme={theme}
                    value={formData.status}
                    onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  >
                    <option value="planned">Planned</option>
                    <option value="approved">Approved</option>
                    <option value="taken">Taken</option>
                  </Select>
                </FormGroup>
              </FlexRow>

              <FormGroup>
                <Label $theme={theme}>Description (optional)</Label>
                <Input
                  $theme={theme}
                  type="text"
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="e.g., Summer vacation"
                />
              </FormGroup>

              <FlexRow $wrap>
                <Button $theme={theme} type="submit" style={{ flex: 1, minWidth: '200px' }}>
                  {editingId ? '💾 Update Time Off' : '✅ Add Time Off'}
                </Button>
                {editingId && (
                  <Button $theme={theme} $variant="secondary" type="button" onClick={resetForm} style={{ flex: 1, minWidth: '120px' }}>
                    Cancel
                  </Button>
                )}
              </FlexRow>
            </form>
          </Card>
        )}

        <TimeOffList>
          {timeOffList.length === 0 ? (
            <Card $theme={theme}>
              <p>No time off scheduled yet</p>
            </Card>
          ) : (
            timeOffList.map((item) => (
              <TimeOffItem key={item.id} $theme={theme}>
                <TimeOffDetails>
                  <TimeOffDates>
                    {format(new Date(item.start_date), 'MMM d, yyyy')} - {format(new Date(item.end_date), 'MMM d, yyyy')}
                  </TimeOffDates>
                  <TimeOffInfo $color={theme.colors.textSecondary}>
                    {item.hours} hours • {item.description || 'No description'}
                  </TimeOffInfo>
                </TimeOffDetails>
                <FlexRow>
                  <StatusBadge 
                    $bgColor={`${getStatusColor(item.status)}20`}
                    $textColor={getStatusColor(item.status)}
                  >
                    {item.status}
                  </StatusBadge>
                  <ActionButtons>
                    <Button 
                      $theme={theme} 
                      $variant="secondary"
                      onClick={() => handleEdit(item)}
                      style={{ padding: '0.5rem 1rem' }}
                    >
                      ✏️ Edit
                    </Button>
                    <Button 
                      $theme={theme} 
                      $variant="danger"
                      onClick={() => handleDelete(item.id)}
                      style={{ padding: '0.5rem 1rem' }}
                    >
                      🗑️ Delete
                    </Button>
                  </ActionButtons>
                </FlexRow>
              </TimeOffItem>
            ))
          )}
        </TimeOffList>
      </Container>
    </Layout>
  );
}