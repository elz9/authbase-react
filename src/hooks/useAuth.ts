// Main auth hook v2.0 - exposes full auth state and operations

import { useContext } from 'react';
import { AuthContext } from '../AuthContext';

export interface UseAuthReturn {
  signIn: (identifier: string, secret: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  user: object | null;
  accessToken: string | null;
  isAuthenticated: boolean;
  isLoading: boolean;
  error: Error | null;
}

export function useAuth(): UseAuthReturn {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider');
  }

  const { state, signIn, signOut, refresh } = context;

  // CHANGED: isLoading is true for any operation in progress
  // More explicit than checking single "loading" state
  const isLoading = 
    state.status === 'initializing' ||
    state.status === 'authenticating' ||
    state.status === 'refreshing' ||
    state.status === 'logging_out';

  return {
    signIn,
    signOut,
    refresh,
    user: state.user,
    accessToken: state.accessToken,
    isAuthenticated: state.status === 'authenticated',
    isLoading,
    error: state.error,
  };
}