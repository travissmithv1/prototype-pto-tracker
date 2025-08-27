import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { useTheme } from '../contexts/ThemeContext';
import { Container, Card, Title, Input, Button, Label, FormGroup, ErrorMessage } from '../styles/common';
import styled, { keyframes } from 'styled-components';

const slideUp = keyframes`
  from { opacity: 0; transform: translateY(30px); }
  to { opacity: 1; transform: translateY(0); }
`;

const LoginContainer = styled.div<{ $bgColor: string }>`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, ${props => props.$bgColor}00 0%, ${props => props.$bgColor}40 100%);
  padding: 1rem;
`;

const LoginCard = styled(Card)`
  width: 100%;
  max-width: 420px;
  animation: ${slideUp} 0.6s ease;
  position: relative;
  backdrop-filter: blur(10px);

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    height: 4px;
    background: linear-gradient(90deg, ${props => props.theme?.colors?.primary || '#6366f1'}, ${props => props.theme?.colors?.success || '#10b981'});
    border-radius: 1rem 1rem 0 0;
  }
`;

const LogoSection = styled.div`
  text-align: center;
  margin-bottom: 2rem;
`;

const Logo = styled.div<{ $primaryColor: string }>`
  font-size: 2rem;
  font-weight: 900;
  background: linear-gradient(135deg, ${props => props.$primaryColor}, #10b981);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin-bottom: 0.5rem;
`;

const Tagline = styled.p<{ $color: string }>`
  color: ${props => props.$color};
  font-size: 0.875rem;
  font-weight: 500;
`;

const DemoInfo = styled.div<{ $bgColor: string; $borderColor: string; $textColor: string }>`
  background: ${props => props.$bgColor};
  border: 1px solid ${props => props.$borderColor};
  border-radius: 0.75rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
`;

const DemoTitle = styled.div<{ $color: string }>`
  font-size: 0.875rem;
  font-weight: 700;
  color: ${props => props.$color};
  margin-bottom: 0.5rem;
  display: flex;
  align-items: center;
  gap: 0.5rem;

  &::before {
    content: '🎭';
  }
`;

const DemoCredential = styled.div<{ $color: string }>`
  font-size: 0.75rem;
  color: ${props => props.$color};
  font-family: monospace;
  background: ${props => `${props.$color}10`};
  padding: 0.25rem 0.5rem;
  border-radius: 0.375rem;
  margin: 0.25rem 0;
`;

const RegisterLink = styled.div<{ $textColor: string; $primaryColor: string }>`
  text-align: center;
  margin-top: 1.5rem;
  color: ${props => props.$textColor};
  
  a {
    color: ${props => props.$primaryColor};
    font-weight: 600;
    text-decoration: none;
    
    &:hover {
      text-decoration: underline;
    }
  }
`;

const ThemeToggle = styled.button<{ $bgColor: string; $textColor: string }>`
  position: absolute;
  top: 1rem;
  right: 1rem;
  background: ${props => props.$bgColor};
  color: ${props => props.$textColor};
  border: 2px solid transparent;
  padding: 0.5rem;
  border-radius: 0.5rem;
  cursor: pointer;
  font-size: 1.125rem;
  transition: all 0.2s;
  
  &:hover {
    border-color: ${props => `${props.$textColor}20`};
    transform: scale(1.05);
  }
`;

export function LoginPage() {
  const { theme, toggleTheme } = useTheme();
  const { login } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('demo@example.com');
  const [password, setPassword] = useState('demo1234');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(email, password);
      navigate('/');
    } catch (err) {
      setError('Invalid email or password');
    } finally {
      setLoading(false);
    }
  };

  return (
    <LoginContainer $bgColor={theme.colors.primary}>
      <ThemeToggle 
        $bgColor={theme.colors.surface}
        $textColor={theme.colors.text}
        onClick={toggleTheme}
        title="Toggle theme"
      >
        {theme.mode === 'light' ? '🌙' : '☀️'}
      </ThemeToggle>
      
      <LoginCard $theme={theme}>
        <LogoSection>
          <Logo $primaryColor={theme.colors.primary}>PTO Tracker</Logo>
          <Tagline $color={theme.colors.textSecondary}>
            Smart time-off management for modern teams
          </Tagline>
        </LogoSection>

        <DemoInfo 
          $bgColor={`${theme.colors.primary}10`}
          $borderColor={`${theme.colors.primary}30`}
          $textColor={theme.colors.textSecondary}
        >
          <DemoTitle $color={theme.colors.primary}>Demo Account</DemoTitle>
          <DemoCredential $color={theme.colors.primary}>
            Email: demo@example.com
          </DemoCredential>
          <DemoCredential $color={theme.colors.primary}>
            Password: demo1234
          </DemoCredential>
        </DemoInfo>
        
        <form onSubmit={handleSubmit}>
          <FormGroup>
            <Label $theme={theme}>Email</Label>
            <Input
              $theme={theme}
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Enter your email"
              required
            />
          </FormGroup>
          <FormGroup>
            <Label $theme={theme}>Password</Label>
            <Input
              $theme={theme}
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              required
            />
          </FormGroup>
          {error && <ErrorMessage $theme={theme}>{error}</ErrorMessage>}
          <Button $theme={theme} $fullWidth type="submit" disabled={loading}>
            {loading ? 'Signing in...' : 'Sign In'}
          </Button>
        </form>
        
        <RegisterLink $textColor={theme.colors.textSecondary} $primaryColor={theme.colors.primary}>
          Don't have an account? <Link to="/register">Create one here</Link>
        </RegisterLink>
      </LoginCard>
    </LoginContainer>
  );
}