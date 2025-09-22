/**
 * Authentication Type Definitions
 * 
 * This file contains all the TypeScript interfaces and types
 * related to user authentication and authorization.
 */

/**
 * User credentials for authentication
 */
export interface UserCredentials {
  username: string;
  password: string;
  code?: string;
}

/**
 * User information interface
 */
export interface User {
  /** Unique user identifier */
  id: string;
  
  /** User's email address */
  email: string;
  
  /** User's display name or username */
  username: string;
  
  /** Account creation timestamp */
  createdAt: string;
  
  /** Email verification status */
  isVerified: boolean;
}

/**
 * Authentication state interface
 * Represents the current authentication status of the user
 */
export interface AuthState {
  /** Whether the user is currently authenticated */
  isAuthenticated: boolean;
  
  /** Whether authentication status is being loaded */
  isLoading: boolean;
  
  /** Whether the user's email has been verified */
  isVerified: boolean;
  
  /** Current authenticated user information */
  user: User | null;
  
  /** JWT authentication token */
  token: string | null;
  
  /** Authentication error message, if any */
  error: string | null;
}

/**
 * Authentication action types for state management
 */
export type AuthAction =
  | { type: 'AUTH_START' }
  | { type: 'AUTH_SUCCESS'; payload: { user: User; token: string } }
  | { type: 'AUTH_FAILURE'; payload: { error: string } }
  | { type: 'VERIFY_SUCCESS'; payload: { user: User } }
  | { type: 'LOGOUT' }
  | { type: 'CLEAR_ERROR' };

/**
 * Initial authentication state
 */
export const initialAuthState: AuthState = {
  isAuthenticated: false,
  isLoading: false,
  isVerified: false,
  user: null,
  token: null,
  error: null,
};