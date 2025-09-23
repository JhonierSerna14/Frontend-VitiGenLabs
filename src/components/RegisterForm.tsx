import { useState } from 'react';
import { UserPlus, Loader2, AlertCircle, CheckCircle, Eye, EyeOff } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface RegisterFormProps {
  onBackToLogin: () => void;
  onRegisterSuccess?: (email: string) => void;
}

export function RegisterForm({ onBackToLogin, onRegisterSuccess }: RegisterFormProps) {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{ 
    username?: string; 
    password?: string; 
    confirmPassword?: string;
  }>({});
  const [isSuccess, setIsSuccess] = useState(false);
  
  const { state, register, clearError } = useAuth();

  const validateEmail = (email: string) => {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  };

  const validatePassword = (password: string) => {
    const hasLength = password.length >= 8;
    const hasNumber = /\d/.test(password);
    const hasLetter = /[a-zA-Z]/.test(password);
    return { hasLength, hasNumber, hasLetter, isValid: hasLength && hasNumber && hasLetter };
  };

  const validateForm = () => {
    const errors: { username?: string; password?: string; confirmPassword?: string } = {};
    
    if (!username.trim()) {
      errors.username = 'El email es requerido';
    } else if (!validateEmail(username.trim())) {
      errors.username = 'Por favor ingresa un email válido';
    }
    
    const passwordValidation = validatePassword(password);
    if (!password) {
      errors.password = 'La contraseña es requerida';
    } else if (!passwordValidation.isValid) {
      errors.password = 'La contraseña debe tener al menos 8 caracteres, incluir letras y números';
    }
    
    if (!confirmPassword) {
      errors.confirmPassword = 'Confirma tu contraseña';
    } else if (password !== confirmPassword) {
      errors.confirmPassword = 'Las contraseñas no coinciden';
    }
    
    setValidationErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    
    if (!validateForm()) {
      return;
    }

    try {
      const result = await register(username.trim(), password);
      setIsSuccess(true);
      setTimeout(() => {
        if (onRegisterSuccess && result.requiresVerification) {
          onRegisterSuccess(result.email);
        } else {
          onBackToLogin();
        }
      }, 2000);
    } catch (error) {
      console.error('Error de registro:', error);
    }
  };

  const handleInputChange = (field: 'username' | 'password' | 'confirmPassword', value: string) => {
    if (field === 'username') {
      setUsername(value);
      if (validationErrors.username) {
        setValidationErrors(prev => ({ ...prev, username: undefined }));
      }
    } else if (field === 'password') {
      setPassword(value);
      if (validationErrors.password) {
        setValidationErrors(prev => ({ ...prev, password: undefined }));
      }
      // Re-validar confirmPassword si ya se ingresó
      if (confirmPassword && value !== confirmPassword) {
        setValidationErrors(prev => ({ ...prev, confirmPassword: 'Las contraseñas no coinciden' }));
      } else if (confirmPassword && value === confirmPassword) {
        setValidationErrors(prev => ({ ...prev, confirmPassword: undefined }));
      }
    } else {
      setConfirmPassword(value);
      if (validationErrors.confirmPassword) {
        setValidationErrors(prev => ({ ...prev, confirmPassword: undefined }));
      }
    }
    
    if (state.error) {
      clearError();
    }
  };

  const passwordValidation = validatePassword(password);

  if (isSuccess) {
    return (
      <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
        <div className="flex justify-center mb-6">
          <CheckCircle className="w-12 h-12 text-green-600" />
        </div>
        <h2 className="text-2xl font-bold text-center mb-4 text-green-600">¡Registro Exitoso!</h2>
        <p className="text-center text-gray-600 mb-6">
          Tu cuenta ha sido creada correctamente. Te enviaremos un código de verificación a tu email para confirmar tu cuenta.
        </p>
        <div className="flex justify-center">
          <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
        </div>
      </div>
    );
  }

  return (
    <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
      <div className="flex justify-center mb-6">
        <UserPlus className="w-12 h-12 text-blue-600" />
      </div>
      <h2 className="text-2xl font-bold text-center mb-6">Crear Cuenta</h2>
      
      {state.error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <span className="text-sm text-red-700">{state.error}</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="username" className="block text-sm font-medium text-gray-700">
            Email
          </label>
          <input
            type="email"
            id="username"
            value={username}
            onChange={(e) => handleInputChange('username', e.target.value)}
            className={`mt-1 block w-full rounded-md shadow-sm focus:ring-blue-500 ${
              validationErrors.username
                ? 'border-red-300 focus:border-red-500'
                : 'border-gray-300 focus:border-blue-500'
            }`}
            placeholder="ejemplo@correo.com"
            disabled={state.isLoading}
            required
          />
          {validationErrors.username && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.username}</p>
          )}
        </div>
        
        <div>
          <label htmlFor="password" className="block text-sm font-medium text-gray-700">
            Contraseña
          </label>
          <div className="relative">
            <input
              type={showPassword ? 'text' : 'password'}
              id="password"
              value={password}
              onChange={(e) => handleInputChange('password', e.target.value)}
              className={`mt-1 block w-full rounded-md shadow-sm focus:ring-blue-500 pr-10 ${
                validationErrors.password
                  ? 'border-red-300 focus:border-red-500'
                  : 'border-gray-300 focus:border-blue-500'
              }`}
              placeholder="Mínimo 8 caracteres"
              disabled={state.isLoading}
              required
            />
            <button
              type="button"
              onClick={() => setShowPassword(!showPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              {showPassword ? (
                <EyeOff className="h-4 w-4 text-gray-400" />
              ) : (
                <Eye className="h-4 w-4 text-gray-400" />
              )}
            </button>
          </div>
          {password && (
            <div className="mt-2 space-y-1">
              <div className={`text-xs ${passwordValidation.hasLength ? 'text-green-600' : 'text-red-600'}`}>
                ✓ Al menos 8 caracteres
              </div>
              <div className={`text-xs ${passwordValidation.hasLetter ? 'text-green-600' : 'text-red-600'}`}>
                ✓ Al menos una letra
              </div>
              <div className={`text-xs ${passwordValidation.hasNumber ? 'text-green-600' : 'text-red-600'}`}>
                ✓ Al menos un número
              </div>
            </div>
          )}
          {validationErrors.password && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.password}</p>
          )}
        </div>
        
        <div>
          <label htmlFor="confirmPassword" className="block text-sm font-medium text-gray-700">
            Confirmar Contraseña
          </label>
          <div className="relative">
            <input
              type={showConfirmPassword ? 'text' : 'password'}
              id="confirmPassword"
              value={confirmPassword}
              onChange={(e) => handleInputChange('confirmPassword', e.target.value)}
              className={`mt-1 block w-full rounded-md shadow-sm focus:ring-blue-500 pr-10 ${
                validationErrors.confirmPassword
                  ? 'border-red-300 focus:border-red-500'
                  : 'border-gray-300 focus:border-blue-500'
              }`}
              placeholder="Confirma tu contraseña"
              disabled={state.isLoading}
              required
            />
            <button
              type="button"
              onClick={() => setShowConfirmPassword(!showConfirmPassword)}
              className="absolute inset-y-0 right-0 pr-3 flex items-center"
            >
              {showConfirmPassword ? (
                <EyeOff className="h-4 w-4 text-gray-400" />
              ) : (
                <Eye className="h-4 w-4 text-gray-400" />
              )}
            </button>
          </div>
          {validationErrors.confirmPassword && (
            <p className="mt-1 text-sm text-red-600">{validationErrors.confirmPassword}</p>
          )}
        </div>
        
        <button
          type="submit"
          disabled={state.isLoading}
          className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {state.isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Creando cuenta...</span>
            </>
          ) : (
            <span>Crear Cuenta</span>
          )}
        </button>
        
        <button
          type="button"
          onClick={onBackToLogin}
          disabled={state.isLoading}
          className="w-full py-2 px-4 border border-gray-300 rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Volver al Login
        </button>
      </form>
    </div>
  );
}