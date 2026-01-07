// Core type definitions for authbase-react v2.0

export interface AuthConfig {
  endpoints: {
    login: string;
    refresh?: string;
    logout?: string;
  };
  storage?: Storage;
}

export interface User {
  [key: string]: any;
}

export interface LoginResponse {
  access_token: string;
  refresh_token?: string;
  user: User;
}

export interface RefreshResponse {
  access_token: string;
}

// Explicit state machine states - no more overloaded "loading"
// Each state represents exactly one situation
export type AuthStatus = 
  | 'idle'              // Not yet initialized
  | 'initializing'      // Loading persisted session from storage
  | 'authenticated'     // User is fully authenticated and ready
  | 'unauthenticated'   // No valid session exists
  | 'authenticating'    // Login operation in progress
  | 'refreshing'        // Token refresh in progress
  | 'logging_out'       // Logout operation in progress
  | 'error';            // Fatal error occurred (initialization only)

export interface AuthState {
  status: AuthStatus;
  user: User | null;
  accessToken: string | null;
  refreshToken: string | null;
  error: Error | null;
}

// State machine actions - explicit and deterministic
// Each action triggers exactly one state transition
export type AuthAction =
  // Initialization flow - happens once on mount
  | { type: 'INIT_START' }
  | { type: 'INIT_SUCCESS'; payload: { user: User; accessToken: string; refreshToken: string | null } }
  | { type: 'INIT_FAILURE'; payload: { error: Error } }
  | { type: 'INIT_EMPTY' }
  // Login flow - user-triggered authentication
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { user: User; accessToken: string; refreshToken: string | null } }
  | { type: 'LOGIN_FAILURE'; payload: { error: Error } }
  // Logout flow - user-triggered session termination
  | { type: 'LOGOUT_START' }
  | { type: 'LOGOUT_SUCCESS' }
  | { type: 'LOGOUT_FAILURE'; payload: { error: Error } }
  // Refresh flow - explicit token renewal
  | { type: 'REFRESH_START' }
  | { type: 'REFRESH_SUCCESS'; payload: { accessToken: string } }
  | { type: 'REFRESH_FAILURE'; payload: { error: Error } }
  // Utility
  | { type: 'CLEAR_ERROR' };

export interface AuthContextValue {
  state: AuthState;
  signIn: (identifier: string, secret: string) => Promise<void>;
  signOut: () => Promise<void>;
  refresh: () => Promise<void>;
  clearError: () => void;
}