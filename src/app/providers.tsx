import { useEffect, type ReactNode } from 'react';
import { MotionConfig } from 'motion/react';
import { ErrorBoundary } from '../components/ui/ErrorBoundary';
import { subscribeToAuthState } from '../features/auth/authService';
import { isFirebaseConfigured } from '../lib/firebase';
import { useAppStore } from './store';

interface AppProvidersProps {
  children: ReactNode;
}

export function AppProviders({ children }: AppProvidersProps) {
  const theme = useAppStore((s) => s.theme);
  const language = useAppStore((s) => s.language);
  const dataStatus = useAppStore((s) => s.dataStatus);
  const loadData = useAppStore((s) => s.loadData);
  const setAuthState = useAppStore((s) => s.setAuthState);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  useEffect(() => {
    document.documentElement.setAttribute('lang', language);
  }, [language]);

  useEffect(() => {
    if (dataStatus === 'idle') {
      void loadData();
    }
  }, [dataStatus, loadData]);

  useEffect(() => {
    if (!isFirebaseConfigured) {
      return;
    }
    const unsubscribe = subscribeToAuthState((user) => {
      if (user) {
        setAuthState('authenticated', user);
      } else {
        const currentShellMode = useAppStore.getState().authShell.mode;
        if (currentShellMode === 'demo') {
          setAuthState('demo', null);
        } else {
          setAuthState('guest', null);
        }
      }
    });
    return unsubscribe;
  }, [setAuthState]);

  return (
    <MotionConfig reducedMotion="user">
      <ErrorBoundary>{children}</ErrorBoundary>
    </MotionConfig>
  );
}
