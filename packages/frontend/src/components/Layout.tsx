import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import styled from 'styled-components';
import { useTheme } from '../contexts/ThemeContext';
import { useAuth } from '../contexts/AuthContext';

const LayoutContainer = styled.div`
  min-height: 100vh;
  display: flex;
  flex-direction: column;
`;

const Header = styled.header<{ $bgColor: string; $borderColor: string }>`
  background: ${props => props.$bgColor};
  border-bottom: 1px solid ${props => props.$borderColor};
  padding: 1.25rem 0;
  backdrop-filter: blur(8px);
  position: sticky;
  top: 0;
  z-index: 1000;
`;

const HeaderContent = styled.div`
  max-width: 1280px;
  margin: 0 auto;
  padding: 0 2rem;
  display: flex;
  justify-content: space-between;
  align-items: center;

  @media (max-width: 768px) {
    padding: 0 1rem;
  }
`;

const Logo = styled.h1<{ $primaryColor: string }>`
  font-size: 1.5rem;
  font-weight: 800;
  background: linear-gradient(135deg, ${props => props.$primaryColor}, #10b981);
  -webkit-background-clip: text;
  -webkit-text-fill-color: transparent;
  background-clip: text;
  margin: 0;
`;

const DesktopNav = styled.nav`
  display: flex;
  gap: 2rem;
  align-items: center;

  @media (max-width: 768px) {
    display: none;
  }
`;

const MobileMenuButton = styled.button<{ $textColor: string }>`
  display: none;
  background: none;
  border: none;
  color: ${props => props.$textColor};
  cursor: pointer;
  font-size: 1.5rem;
  padding: 0.5rem;
  
  @media (max-width: 768px) {
    display: block;
  }
`;

const MobileNav = styled.nav<{ $isOpen: boolean; $bgColor: string; $borderColor: string }>`
  display: none;
  
  @media (max-width: 768px) {
    display: ${props => props.$isOpen ? 'block' : 'none'};
    position: absolute;
    top: 100%;
    left: 0;
    right: 0;
    background: ${props => props.$bgColor};
    border-bottom: 1px solid ${props => props.$borderColor};
    padding: 1rem;
    box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
  }
`;

const MobileNavLinks = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  margin-bottom: 1rem;
`;

const MobileUserSection = styled.div`
  display: flex;
  flex-direction: column;
  gap: 1rem;
  padding-top: 1rem;
  border-top: 1px solid ${props => props.theme?.colors?.border || '#e5e7eb'};
`;

const NavLink = styled(Link)<{ $active: boolean; $textColor: string; $primaryColor: string }>`
  color: ${props => props.$active ? props.$primaryColor : props.$textColor};
  font-weight: ${props => props.$active ? 700 : 500};
  transition: all 0.2s;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  text-decoration: none;
  position: relative;

  &:hover {
    color: ${props => props.$primaryColor};
    background: ${props => `${props.$primaryColor}10`};
  }

  ${props => props.$active && `
    background: ${props.$primaryColor}15;
    &::after {
      content: '';
      position: absolute;
      bottom: -1px;
      left: 50%;
      transform: translateX(-50%);
      width: 50%;
      height: 2px;
      background: ${props.$primaryColor};
      border-radius: 1px;
    }
  `}
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: 1rem;

  @media (max-width: 768px) {
    display: none;
  }
`;

const UserEmail = styled.span<{ $textColor: string }>`
  color: ${props => props.$textColor};
  font-weight: 500;
  font-size: 0.875rem;

  @media (max-width: 992px) {
    display: none;
  }
`;

const IconButton = styled.button<{ $bgColor: string; $textColor: string; $hoverColor?: string }>`
  background: ${props => props.$bgColor};
  color: ${props => props.$textColor};
  border: 2px solid transparent;
  padding: 0.625rem;
  border-radius: 0.75rem;
  cursor: pointer;
  font-size: 1.125rem;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all 0.2s;
  width: 2.75rem;
  height: 2.75rem;

  &:hover {
    transform: translateY(-2px);
    background: ${props => props.$hoverColor || props.$bgColor};
    border-color: ${props => props.$hoverColor ? 'transparent' : `${props.$textColor}20`};
  }
`;

const LogoutButton = styled.button<{ $textColor: string; $errorColor: string }>`
  background: none;
  border: none;
  color: ${props => props.$textColor};
  cursor: pointer;
  font-size: 0.875rem;
  font-weight: 500;
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  transition: all 0.2s;

  &:hover {
    background: ${props => `${props.$errorColor}10`};
    color: ${props => props.$errorColor};
  }
`;

const Main = styled.main`
  flex: 1;
`;

const Overlay = styled.div<{ $isOpen: boolean }>`
  display: ${props => props.$isOpen ? 'block' : 'none'};
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.3);
  z-index: 999;
  
  @media (min-width: 769px) {
    display: none;
  }
`;

export function Layout({ children }: { children: React.ReactNode }) {
  const { theme, toggleTheme } = useTheme();
  const { user, logout } = useAuth();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { path: '/', label: 'Dashboard' },
    { path: '/time-off', label: 'Time Off' },
    { path: '/projections', label: 'Projections' },
    { path: '/configuration', label: 'Settings' },
  ];

  const toggleMobileMenu = () => setMobileMenuOpen(!mobileMenuOpen);
  const closeMobileMenu = () => setMobileMenuOpen(false);

  return (
    <LayoutContainer>
      <Overlay $isOpen={mobileMenuOpen} onClick={closeMobileMenu} />
      <Header $bgColor={theme.colors.surface} $borderColor={theme.colors.border}>
        <HeaderContent>
          <Logo $primaryColor={theme.colors.primary}>PTO Tracker</Logo>
          
          <DesktopNav>
            {navItems.map((item) => (
              <NavLink 
                key={item.path}
                to={item.path} 
                $active={location.pathname === item.path}
                $textColor={theme.colors.textSecondary}
                $primaryColor={theme.colors.primary}
              >
                {item.label}
              </NavLink>
            ))}
          </DesktopNav>

          <UserSection>
            <UserEmail $textColor={theme.colors.textSecondary}>{user?.email}</UserEmail>
            <IconButton 
              $bgColor={theme.colors.background} 
              $textColor={theme.colors.text}
              $hoverColor={theme.colors.primary}
              onClick={toggleTheme}
              title="Toggle theme"
            >
              {theme.mode === 'light' ? '🌙' : '☀️'}
            </IconButton>
            <LogoutButton 
              $textColor={theme.colors.textSecondary} 
              $errorColor={theme.colors.error}
              onClick={logout}
            >
              Logout
            </LogoutButton>
          </UserSection>

          <MobileMenuButton 
            $textColor={theme.colors.text}
            onClick={toggleMobileMenu}
          >
            {mobileMenuOpen ? '✕' : '☰'}
          </MobileMenuButton>
        </HeaderContent>

        <MobileNav 
          $isOpen={mobileMenuOpen} 
          $bgColor={theme.colors.surface}
          $borderColor={theme.colors.border}
        >
          <MobileNavLinks>
            {navItems.map((item) => (
              <NavLink 
                key={item.path}
                to={item.path} 
                $active={location.pathname === item.path}
                $textColor={theme.colors.textSecondary}
                $primaryColor={theme.colors.primary}
                onClick={closeMobileMenu}
              >
                {item.label}
              </NavLink>
            ))}
          </MobileNavLinks>
          
          <MobileUserSection>
            <div style={{ color: theme.colors.textSecondary, fontSize: '0.875rem' }}>
              {user?.email}
            </div>
            <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
              <IconButton 
                $bgColor={theme.colors.background} 
                $textColor={theme.colors.text}
                onClick={toggleTheme}
                title="Toggle theme"
              >
                {theme.mode === 'light' ? '🌙' : '☀️'}
              </IconButton>
              <LogoutButton 
                $textColor={theme.colors.textSecondary} 
                $errorColor={theme.colors.error}
                onClick={logout}
              >
                Logout
              </LogoutButton>
            </div>
          </MobileUserSection>
        </MobileNav>
      </Header>
      <Main>{children}</Main>
    </LayoutContainer>
  );
}