import { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { apiService, UserResponse } from '../services/api';

// Tipos para el estado de autenticación
export interface AuthState {
  isAuthenticated: boolean;
  token: string | null;
  user: UserResponse | null;
  isVerified: boolean;
  isLoading: boolean;
  error: string | null;
}

// Tipos para las acciones
type AuthAction =
  | { type: 'LOGIN_START' }
  | { type: 'LOGIN_SUCCESS'; payload: { token: string; user?: UserResponse } }
  | { type: 'LOGIN_FAILURE'; payload: string }
  | { type: 'VERIFICATION_SUCCESS' }
  | { type: 'LOGOUT' }
  | { type: 'SET_USER'; payload: UserResponse }
  | { type: 'CLEAR_ERROR' }
  | { type: 'SET_LOADING'; payload: boolean };

// Estado inicial
const initialState: AuthState = {
  isAuthenticated: false,
  token: null,
  user: null,
  isVerified: false,
  isLoading: false,
  error: null,
};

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
      return {
        ...state,
        isAuthenticated: true,
        token: action.payload.token,
        user: action.payload.user || null,
        isVerified: false, // Se verificará después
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
      return {
        ...state,
        isVerified: true,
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
    case 'CLEAR_ERROR':
      return {
        ...state,
        error: null,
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
  register: (username: string, password: string) => Promise<void>;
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
      if (token) {
        try {
          dispatch({ type: 'SET_LOADING', payload: true });
          const user = await apiService.getCurrentUser();
          dispatch({
            type: 'LOGIN_SUCCESS',
            payload: { token, user },
          });
          dispatch({ type: 'VERIFICATION_SUCCESS' }); // Asumir verificado si el token funciona
        } catch (error) {
          // Token inválido
          apiService.clearToken();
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
      dispatch({ type: 'SET_LOADING', payload: false });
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
      dispatch({ type: 'VERIFICATION_SUCCESS' });
      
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