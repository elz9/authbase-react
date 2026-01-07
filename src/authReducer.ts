// Deterministic state machine for authentication v2.0
// All state transitions are explicit and predictable
// Each status value represents exactly one operational state

import { AuthState, AuthAction } from './types';

export const initialState: AuthState = {
  status: 'idle',
  user: null,
  accessToken: null,
  refreshToken: null,
  error: null,
};

export function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    // Initialization flow
    // Happens once on mount to restore persisted session
    case 'INIT_START':
      return {
        ...state,
        status: 'initializing',
        error: null,
      };

    case 'INIT_SUCCESS':
      return {
        status: 'authenticated',
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
        error: null,
      };

    // CHANGED: Preserve initialization errors instead of silently failing
    // This helps debugging corrupted storage or other init issues
    case 'INIT_FAILURE':
      return {
        status: 'error',
        user: null,
        accessToken: null,
        refreshToken: null,
        error: action.payload.error,
      };

    // NEW: Explicit action for empty storage (not an error)
    case 'INIT_EMPTY':
      return {
        status: 'unauthenticated',
        user: null,
        accessToken: null,
        refreshToken: null,
        error: null,
      };

    // Login flow
    // User explicitly provides credentials
    case 'LOGIN_START':
      return {
        ...state,
        status: 'authenticating',
        error: null,
      };

    case 'LOGIN_SUCCESS':
      return {
        status: 'authenticated',
        user: action.payload.user,
        accessToken: action.payload.accessToken,
        refreshToken: action.payload.refreshToken,
        error: null,
      };

    case 'LOGIN_FAILURE':
      return {
        status: 'unauthenticated',
        user: null,
        accessToken: null,
        refreshToken: null,
        error: action.payload.error,
      };

    // Logout flow
    // User explicitly ends session
    case 'LOGOUT_START':
      return {
        ...state,
        status: 'logging_out',
        error: null,
      };

    case 'LOGOUT_SUCCESS':
      return {
        status: 'unauthenticated',
        user: null,
        accessToken: null,
        refreshToken: null,
        error: null,
      };

    case 'LOGOUT_FAILURE':
      // Even if backend logout fails, clear local state
      // User intended to logout, honor that intent
      return {
        status: 'unauthenticated',
        user: null,
        accessToken: null,
        refreshToken: null,
        error: action.payload.error,
      };

    // Refresh flow
    // Explicitly triggered token renewal
    case 'REFRESH_START':
      // CHANGED: Keep user and tokens during refresh
      // Don't clear state until we know refresh failed
      return {
        ...state,
        status: 'refreshing',
        error: null,
      };

    case 'REFRESH_SUCCESS':
      // CHANGED: Only update access token, preserve everything else
      // User and refresh token remain unchanged
      return {
        ...state,
        status: 'authenticated',
        accessToken: action.payload.accessToken,
        error: null,
      };

    case 'REFRESH_FAILURE':
      // CHANGED: Refresh failure means session is completely dead
      // Clear everything and force re-authentication
      // This is correct because invalid refresh token = no valid session
      return {
        status: 'unauthenticated',
        user: null,
        accessToken: null,
        refreshToken: null,
        error: action.payload.error,
      };

    case 'CLEAR_ERROR':
      // Can only clear error from error state
      // Transitions to unauthenticated so user can try again
      if (state.status === 'error') {
        return {
          ...state,
          status: 'unauthenticated',
          error: null,
        };
      }
      // From other states, just clear the error field
      return {
        ...state,
        error: null,
      };

    default:
      return state;
  }
}