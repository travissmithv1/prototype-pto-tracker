import { createGlobalStyle } from 'styled-components';
import { useTheme } from '../contexts/ThemeContext';

export function GlobalStyles() {
  const { theme } = useTheme();
  
  const StyledGlobal = createGlobalStyle`
    * {
      margin: 0;
      padding: 0;
      box-sizing: border-box;
    }

    body {
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Oxygen, Ubuntu, Cantarell, 'Open Sans', 'Helvetica Neue', sans-serif;
      background-color: ${theme.colors.background};
      color: ${theme.colors.text};
      line-height: 1.6;
      transition: background-color 0.3s ease, color 0.3s ease;
    }

    input, button, textarea, select {
      font-family: inherit;
    }

    a {
      color: inherit;
      text-decoration: none;
    }
  `;
  
  return <StyledGlobal />;
}