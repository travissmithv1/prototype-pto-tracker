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

const RegisterContainer = styled.div<{ $bgColor: string }>`
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background: linear-gradient(135deg, ${props => props.$bgColor}00 0%, ${props => props.$bgColor}40 100%);
  padding: 1rem;
`;

const RegisterCard = styled(Card)`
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
    background: linear-gradient(90deg, ${props => props.theme?.colors?.success || '#10b981'}, ${props => props.theme?.colors?.primary || '#6366f1'});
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
  background: linear-gradient(135deg, #10b981, ${props => props.$primaryColor});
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

const LoginLink = styled.div<{ $textColor: string; $primaryColor: string }>`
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

export function RegisterPage() {
  const { theme, toggleTheme } = useTheme();
  const { register } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');

    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }

    if (password.length < 8) {
      setError('Password must be at least 8 characters');
      return;
    }

    setLoading(true);

    try {
      await register(email, password);
      navigate('/');
    } catch (err) {
      setError('Registration failed. Email may already be in use.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <RegisterContainer $bgColor={theme.colors.success}>
      <ThemeToggle 
        $bgColor={theme.colors.surface}
        $textColor={theme.colors.text}
        onClick={toggleTheme}
        title="Toggle theme"
      >
        {theme.mode === 'light' ? '🌙' : '☀️'}
      </ThemeToggle>
      
      <RegisterCard $theme={theme}>
        <LogoSection>
          <Logo $primaryColor={theme.colors.primary}>PTO Tracker</Logo>
          <Tagline $color={theme.colors.textSecondary}>
            Join thousands managing their time off smarter
          </Tagline>
        </LogoSection>
        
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
              placeholder="Create a password (8+ characters)"
              required
            />
          </FormGroup>
          <FormGroup>
            <Label $theme={theme}>Confirm Password</Label>
            <Input
              $theme={theme}
              type="password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Confirm your password"
              required
            />
          </FormGroup>
          {error && <ErrorMessage $theme={theme}>{error}</ErrorMessage>}
          <Button $theme={theme} $fullWidth type="submit" disabled={loading}>
            {loading ? 'Creating account...' : 'Create Account'}
          </Button>
        </form>
        
        <LoginLink $textColor={theme.colors.textSecondary} $primaryColor={theme.colors.primary}>
          Already have an account? <Link to="/login">Sign in here</Link>
        </LoginLink>
      </RegisterCard>
    </RegisterContainer>
  );
}