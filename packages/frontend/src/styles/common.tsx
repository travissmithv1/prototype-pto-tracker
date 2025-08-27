import styled, { css, keyframes } from 'styled-components';
import { useTheme } from '../contexts/ThemeContext';

interface StyledComponentProps {
  $theme: ReturnType<typeof useTheme>['theme'];
}

const fadeIn = keyframes`
  from { opacity: 0; transform: translateY(10px); }
  to { opacity: 1; transform: translateY(0); }
`;

export const Container = styled.div<StyledComponentProps>`
  max-width: 1280px;
  margin: 0 auto;
  padding: 2rem;
  animation: ${fadeIn} 0.3s ease;

  @media (max-width: 768px) {
    padding: 1rem 0.75rem;
  }
`;

export const Card = styled.div<StyledComponentProps>`
  background: ${props => props.$theme.colors.surface};
  border-radius: 1rem;
  padding: 1.75rem;
  box-shadow: ${props => props.$theme.mode === 'light' 
    ? '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)' 
    : '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)'};
  border: 1px solid ${props => props.$theme.colors.border};
  transition: transform 0.2s, box-shadow 0.2s;

  @media (max-width: 768px) {
    padding: 1.25rem;
    border-radius: 0.75rem;
  }
`;

export const Button = styled.button<StyledComponentProps & { $variant?: 'primary' | 'secondary' | 'danger'; $fullWidth?: boolean }>`
  padding: 0.875rem 1.75rem;
  border-radius: 0.75rem;
  font-size: 1rem;
  font-weight: 600;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 0.5rem;
  ${props => props.$fullWidth && 'width: 100%;'}
  
  ${props => {
    const colors = props.$theme.colors;
    switch (props.$variant) {
      case 'danger':
        return `
          background: ${colors.error};
          color: white;
          box-shadow: 0 2px 4px rgba(239, 68, 68, 0.2);
          &:hover { 
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(239, 68, 68, 0.3);
          }
          &:active { transform: translateY(0); }
        `;
      case 'secondary':
        return `
          background: ${props.$theme.mode === 'light' ? colors.background : colors.surface};
          color: ${colors.text};
          border: 2px solid ${colors.border};
          &:hover { 
            background: ${colors.border};
            transform: translateY(-2px);
          }
          &:active { transform: translateY(0); }
        `;
      default:
        return `
          background: ${colors.primary};
          color: white;
          box-shadow: 0 2px 4px rgba(37, 99, 235, 0.2);
          &:hover { 
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(37, 99, 235, 0.3);
          }
          &:active { transform: translateY(0); }
        `;
    }
  }}

  &:disabled {
    opacity: 0.5;
    cursor: not-allowed;
    transform: none !important;
  }

  @media (max-width: 768px) {
    padding: 0.75rem 1.25rem;
    font-size: 0.9375rem;
  }
`;

export const Input = styled.input<StyledComponentProps & { $error?: boolean }>`
  width: 100%;
  padding: 0.875rem 1rem;
  border-radius: 0.75rem;
  border: 2px solid ${props => props.$error ? props.$theme.colors.error : props.$theme.colors.border};
  background: ${props => props.$theme.colors.background};
  color: ${props => props.$theme.colors.text};
  font-size: 1rem;
  transition: all 0.2s;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: ${props => props.$theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => `${props.$theme.colors.primary}20`};
  }

  &::placeholder {
    color: ${props => props.$theme.colors.textSecondary};
  }

  @media (max-width: 768px) {
    padding: 0.75rem 0.875rem;
    font-size: 16px;
  }
`;

export const Label = styled.label<StyledComponentProps>`
  display: block;
  margin-bottom: 0.5rem;
  font-weight: 600;
  color: ${props => props.$theme.colors.text};
  font-size: 0.875rem;
  text-transform: uppercase;
  letter-spacing: 0.025em;
`;

export const Select = styled.select<StyledComponentProps>`
  width: 100%;
  padding: 0.875rem 1rem;
  border-radius: 0.75rem;
  border: 2px solid ${props => props.$theme.colors.border};
  background: ${props => props.$theme.colors.background};
  color: ${props => props.$theme.colors.text};
  font-size: 1rem;
  cursor: pointer;
  transition: all 0.2s;
  font-family: inherit;

  &:focus {
    outline: none;
    border-color: ${props => props.$theme.colors.primary};
    box-shadow: 0 0 0 3px ${props => `${props.$theme.colors.primary}20`};
  }

  @media (max-width: 768px) {
    padding: 0.75rem 0.875rem;
    font-size: 16px;
  }
`;

const messageBase = css<StyledComponentProps>`
  font-size: 0.875rem;
  margin-top: 0.5rem;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 0.375rem;
`;

export const ErrorMessage = styled.div<StyledComponentProps>`
  ${messageBase}
  color: ${props => props.$theme.colors.error};
  
  &::before {
    content: '⚠';
  }
`;

export const SuccessMessage = styled.div<StyledComponentProps>`
  ${messageBase}
  color: ${props => props.$theme.colors.success};
  
  &::before {
    content: '✓';
  }
`;

export const Title = styled.h1<StyledComponentProps>`
  font-size: 2.25rem;
  font-weight: 800;
  color: ${props => props.$theme.colors.text};
  margin-bottom: 2rem;
  line-height: 1.2;

  @media (max-width: 768px) {
    font-size: 1.875rem;
    margin-bottom: 1.5rem;
  }
`;

export const Subtitle = styled.h2<StyledComponentProps>`
  font-size: 1.5rem;
  font-weight: 700;
  color: ${props => props.$theme.colors.text};
  margin-bottom: 1.25rem;
  line-height: 1.3;

  @media (max-width: 768px) {
    font-size: 1.25rem;
    margin-bottom: 1rem;
  }
`;

export const FormGroup = styled.div`
  margin-bottom: 1.75rem;
`;

export const FlexRow = styled.div<{ $wrap?: boolean; $justify?: string; $align?: string }>`
  display: flex;
  gap: 1rem;
  align-items: ${props => props.$align || 'center'};
  justify-content: ${props => props.$justify || 'flex-start'};
  flex-wrap: ${props => props.$wrap ? 'wrap' : 'nowrap'};

  @media (max-width: 768px) {
    flex-wrap: wrap;
    gap: 0.75rem;
  }
`;

export const Grid = styled.div<{ $columns?: number; $gap?: string }>`
  display: grid;
  grid-template-columns: repeat(${props => props.$columns || 1}, 1fr);
  gap: ${props => props.$gap || '1.5rem'};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
    gap: 1rem;
  }

  @media (max-width: 480px) {
    gap: 0.75rem;
  }
`;

export const LoadingSkeleton = styled.div<StyledComponentProps>`
  background: linear-gradient(90deg, ${props => props.$theme.colors.border} 25%, transparent 50%, ${props => props.$theme.colors.border} 75%);
  background-size: 200% 100%;
  animation: ${keyframes`
    0% { background-position: 200% 0; }
    100% { background-position: -200% 0; }
  `} 1.5s infinite;
  border-radius: 0.5rem;
  height: 1rem;
  
  &.large {
    height: 3rem;
  }
  
  &.medium {
    height: 2rem;
  }
`;