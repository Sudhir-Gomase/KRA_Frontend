'use client';

import { createTheme, ThemeProvider as MUIThemeProvider } from '@mui/material/styles';
import { ConfigProvider, theme as antTheme } from 'antd';
import { ReactNode } from 'react';
import { useTheme } from 'next-themes';
import { useEffect, useState } from 'react';

// MUI High-Tech Glassmorphism Theme
const darkTheme = createTheme({
  palette: {
    mode: 'dark',
    primary: {
      main: '#6366f1', // Indigo
    },
    secondary: {
      main: '#a855f7', // Purple
    },
    background: {
      default: 'rgba(10, 10, 20, 0.95)',
      paper: 'rgba(20, 20, 35, 0.6)',
    },
    text: {
      primary: '#ffffff',
      secondary: '#94a3b8',
    },
  },
  typography: {
    fontFamily: '"Poppins", "Inter", "Space Grotesk", sans-serif',
  },
  components: {
    MuiButton: {
      styleOverrides: {
        root: {
          borderRadius: '12px',
          textTransform: 'none',
          fontWeight: 600,
          backdropFilter: 'blur(10px)',
          transition: 'all 0.3s ease',
        },
      },
    },
    MuiPaper: {
      styleOverrides: {
        root: {
          backgroundImage: 'none',
          backgroundColor: 'rgba(255, 255, 255, 0.05)',
          backdropFilter: 'blur(20px)',
          border: '1px solid rgba(255, 255, 255, 0.1)',
          borderRadius: '16px',
        },
      },
    },
  },
});

export function ModernConfig({ children }: { children: ReactNode }) {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!mounted) return <>{children}</>;

  return (
    <ConfigProvider
      theme={{
        algorithm: antTheme.darkAlgorithm,
        token: {
          colorPrimary: '#6366f1',
          borderRadius: 12,
          colorBgContainer: 'rgba(20, 20, 35, 0.6)',
          colorBgElevated: 'rgba(30, 30, 50, 0.8)',
          colorBorder: 'rgba(255, 255, 255, 0.1)',
        },
      }}
    >
      <MUIThemeProvider theme={darkTheme}>
        <div className="min-h-screen bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-blue-900 via-slate-950 to-black text-slate-100 selection:bg-indigo-500/30">
          {/* Ambient background effects */}
          <div className="fixed inset-0 overflow-hidden pointer-events-none">
            <div className="absolute top-[-10%] right-[-10%] w-[50%] h-[50%] bg-indigo-500/10 blur-[120px] rounded-full animate-pulse" />
            <div className="absolute bottom-[-10%] left-[-10%] w-[40%] h-[40%] bg-purple-500/10 blur-[100px] rounded-full animate-pulse" style={{ animationDelay: '2s' }} />
          </div>
          {children}
        </div>
      </MUIThemeProvider>
    </ConfigProvider>
  );
}
