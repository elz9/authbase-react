// Route protection component v2.0 - simple and predictable

import React, { useContext, useEffect } from 'react';
import { AuthContext } from '../AuthContext';

interface RequireAuthProps {
  children: React.ReactNode;
  redirectTo: string;
  fallback?: React.ReactNode;
}

export function RequireAuth({ children, redirectTo, fallback = null }: RequireAuthProps) {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('RequireAuth must be used within AuthProvider');
  }

  const { state } = context;

  // Redirect if unauthenticated
  useEffect(() => {
    if (state.status === 'unauthenticated') {
      window.location.href = redirectTo;
    }
  }, [state.status, redirectTo]);

  // CHANGED: More explicit handling of each state
  // Show fallback while determining auth status
  if (
    state.status === 'idle' || 
    state.status === 'initializing' ||
    state.status === 'authenticating' ||
    state.status === 'refreshing' ||
    state.status === 'logging_out'
  ) {
    return <>{fallback}</>;
  }

  // Not authenticated - will redirect via useEffect
  if (state.status === 'unauthenticated') {
    return <>{fallback}</>;
  }

  // Error state during initialization - show fallback and let user retry
  if (state.status === 'error') {
    return <>{fallback}</>;
  }

  // Authenticated - render protected content
  if (state.status === 'authenticated') {
    return <>{children}</>;
  }

  // Should never reach here, but TypeScript needs it
  return <>{fallback}</>;
}