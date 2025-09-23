import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { apiService, UserResponse } from '../services/api';

// Constantes para verificación temporal
const VERIFICATION_DURATION = 24 * 60 * 60 * 1000; // 24 horas en milisegundos

// Tipos para el estado de autenticación
export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: UserResponse | null;
  isVerified: boolean;
  lastVerification: number | null; // Timestamp de la última verificación
  isLoading: boolean;
  error: string | null;
}

// Tipos para las acciones
type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { token: string; user?: UserResponse } }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'VERIFICATION_SUCCESS'; payload: { timestamp: number } }
  | { type: 'LOGOUT' }
  | { type: 'SET_USER'; payload: UserResponse }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'SET_VERIFICATION_STATUS'; payload: { isVerified: boolean; lastVerification: number | null } };

// Estado inicial
const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
  user: null,
  isVerified: false,
  lastVerification: null,
  isLoading: false,
  error: null,
};

/**
 * Verifica si la verificación sigue siendo válida (dentro de las 24 horas)
 */
function isVerificationValid(lastVerification: number | null): boolean {
  if (!lastVerification) return false;
  const now = Date.now();
  return (now - lastVerification) < VERIFICATION_DURATION;
}

// Reducer para manejar el estado
function authReducer(state: AuthState, action: AuthAction): AuthState {
  switch (action.type) {
    case 'LOGIN_START':
      return {
        ...state,
        isLoading: true,
        error: null,
      };
    case 'LOGIN_SUCCESS':
      // Verificar si la verificación anterior sigue siendo válida
      const isCurrentVerificationValid = isVerificationValid(state.lastVerification);
      return {
        ...state,
        isAuthenticated: true,
        token: action.payload.token,
        user: action.payload.user || null,
        isVerified: isCurrentVerificationValid,
        isLoading: false,
        error: null,
      };
    case 'LOGIN_FAILURE':
      return {
        ...state,
        isAuthenticated: false,
        token: null,
        user: null,
        isVerified: false,
        isLoading: false,
        error: action.payload,
      };
    case 'VERIFICATION_SUCCESS':
      const timestamp = action.payload.timestamp;
      // Guardar timestamp en localStorage para persistencia
      localStorage.setItem('lastVerification', timestamp.toString());
      return {
        ...state,
        isVerified: true,
        lastVerification: timestamp,
        error: null,
      };
    case 'LOGOUT':
      return {
        ...initialState,
      };
    case 'SET_USER':
      return {
        ...state,
        user: action.payload,
      };
    case 'SET_VERIFICATION_STATUS':
      return {
        ...state,
        isVerified: action.payload.isVerified,
        lastVerification: action.payload.lastVerification,
      };
    case 'SET_LOADING':
      return {
        ...state,
        isLoading: action.payload,
      };
    default:
      return state;
  }
}

// Contexto
interface AuthContextType {
  state: AuthState;
  login: (username: string, password: string) => Promise<void>;
  register: (username: string, password: string) => Promise<{ requiresVerification: boolean; email: string }>;
  verifySecurityKey: (email: string, securityKey: string) => Promise<void>;
  requestSecurityKey: (email: string) => Promise<void>;
  logout: () => void;
  clearError: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

// Provider
interface AuthProviderProps {
  children: ReactNode;
}

export function AuthProvider({ children }: AuthProviderProps) {
  const [state, dispatch] = useReducer(authReducer, initialState);

  // Verificar token al cargar la aplicación
  useEffect(() => {
    const checkToken = async () => {
      const token = apiService.getToken();
      const lastVerification = localStorage.getItem('lastVerification');
      const lastVerificationTime = lastVerification ? parseInt(lastVerification) : null;
      
      if (token) {
        try {
          dispatch({ type: 'SET_LOADING', payload: true });
          const user = await apiService.getCurrentUser();
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: { token, user },
          });
          
          // Verificar si la verificación anterior sigue siendo válida
          const isStillVerified = isVerificationValid(lastVerificationTime);
          dispatch({ 
            type: 'SET_VERIFICATION_STATUS', 
            payload: { 
              isVerified: isStillVerified, 
              lastVerification: lastVerificationTime 
            } 
          });
        } catch (error) {
          // Token inválido
          apiService.clearToken();
          localStorage.removeItem('lastVerification');
          dispatch({ type: 'LOGOUT' });
        } finally {
          dispatch({ type: 'SET_LOADING', payload: false });
        }
      }
    };

    checkToken();
  }, []);

  const login = async (username: string, password: string) => {
    try {
      dispatch({ type: 'LOGIN_START' });
      const response = await apiService.login(username, password);
      apiService.setToken(response.access_token);
      
      // Intentar obtener información del usuario
      try {
        const user = await apiService.getCurrentUser();
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: { token: response.access_token, user },
        });
      } catch {
        // Si no se puede obtener el usuario, probablemente necesita verificación
        dispatch({
          type: 'LOGIN_SUCCESS',
          payload: { token: response.access_token },
        });
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'Error al iniciar sesión';
      dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage });
      throw new Error(errorMessage);
    }
  };

  const register = async (username: string, password: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await apiService.register(username, password);
      
      // Después del registro exitoso, el usuario necesita verificar su email
      // Retornamos un objeto con información para manejar la redirección
      dispatch({ type: 'SET_LOADING', payload: false });
      return { requiresVerification: true, email: username };
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'Error al registrarse';
      dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage });
      throw new Error(errorMessage);
    }
  };

  const verifySecurityKey = async (email: string, securityKey: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await apiService.verifySecurityKey(email, securityKey);
      
      const currentTimestamp = Date.now();
      dispatch({ 
        type: 'VERIFICATION_SUCCESS', 
        payload: { timestamp: currentTimestamp } 
      });
      
      // Obtener información del usuario después de la verificación
      if (state.token) {
        try {
          const user = await apiService.getCurrentUser();
          dispatch({ type: 'SET_USER', payload: user });
        } catch (error) {
          console.error('Error al obtener información del usuario:', error);
        }
      }
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'Error al verificar el código';
      dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage });
      throw new Error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const requestSecurityKey = async (email: string) => {
    try {
      dispatch({ type: 'SET_LOADING', payload: true });
      await apiService.requestSecurityKey(email);
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'Error al solicitar nuevo código';
      dispatch({ type: 'LOGIN_FAILURE', payload: errorMessage });
      throw new Error(errorMessage);
    } finally {
      dispatch({ type: 'SET_LOADING', payload: false });
    }
  };

  const logout = () => {
    apiService.clearToken();
    dispatch({ type: 'LOGOUT' });
  };

  const clearError = () => {
    dispatch({ type: 'CLEAR_ERROR' });
  };

  const value: AuthContextType = {
    state,
    login,
    register,
    verifySecurityKey,
    requestSecurityKey,
    logout,
    clearError,
  };

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

// Hook personalizado para usar el contexto
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth debe ser usado dentro de un AuthProvider');
  }
  return context;
}

export default AuthContext;