import { useState } from 'react';
import { KeyRound, Loader2, AlertCircle, Mail, RefreshCw } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';

interface VerificationFormProps {
  email: string;
  onVerificationSuccess: () => void;
  onBackToLogin: () => void;
}

export function VerificationForm({ email, onVerificationSuccess, onBackToLogin }: VerificationFormProps) {
  const [code, setCode] = useState('');
  const [validationError, setValidationError] = useState<string>('');
  const [isRequestingNewCode, setIsRequestingNewCode] = useState(false);
  const [newCodeRequested, setNewCodeRequested] = useState(false);
  
  const { state, verifySecurityKey, requestSecurityKey, clearError } = useAuth();

  const validateCode = (code: string) => {
    if (!code.trim()) {
      return 'El código es requerido';
    }
    if (code.length !== 6) {
      return 'El código debe tener 6 dígitos';
    }
    if (!/^\d+$/.test(code)) {
      return 'El código solo debe contener números';
    }
    return '';
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    clearError();
    
    const error = validateCode(code);
    if (error) {
      setValidationError(error);
      return;
    }

    try {
      await verifySecurityKey(email, code);
      onVerificationSuccess();
    } catch (error) {
      console.error('Error de verificación:', error);
    }
  };

  const handleCodeChange = (value: string) => {
    // Solo permitir números y máximo 6 caracteres
    const numericValue = value.replace(/\D/g, '').slice(0, 6);
    setCode(numericValue);
    
    if (validationError) {
      setValidationError('');
    }
    if (state.error) {
      clearError();
    }
  };

  const handleRequestNewCode = async () => {
    try {
      setIsRequestingNewCode(true);
      await requestSecurityKey(email);
      setNewCodeRequested(true);
      setCode('');
      
      // Ocultar el mensaje después de 3 segundos
      setTimeout(() => {
        setNewCodeRequested(false);
      }, 3000);
    } catch (error) {
      console.error('Error al solicitar nuevo código:', error);
    } finally {
      setIsRequestingNewCode(false);
    }
  };

  return (
    <div className="w-full max-w-md p-8 bg-white rounded-lg shadow-md">
      <div className="flex justify-center mb-6">
        <KeyRound className="w-12 h-12 text-blue-600" />
      </div>
      <h2 className="text-2xl font-bold text-center mb-4">Verificación de Seguridad</h2>
      
      <div className="mb-6 p-4 bg-blue-50 border border-blue-200 rounded-md">
        <div className="flex items-center space-x-2 mb-2">
          <Mail className="w-5 h-5 text-blue-600" />
          <span className="text-sm font-medium text-blue-800">Código enviado a:</span>
        </div>
        <p className="text-sm text-blue-700 font-mono break-all">{email}</p>
      </div>

      {newCodeRequested && (
        <div className="mb-4 p-4 bg-green-50 border border-green-200 rounded-md">
          <p className="text-sm text-green-700">
            ✓ Nuevo código enviado exitosamente a tu email
          </p>
        </div>
      )}

      {state.error && (
        <div className="mb-4 p-4 bg-red-50 border border-red-200 rounded-md flex items-center space-x-2">
          <AlertCircle className="w-5 h-5 text-red-500 flex-shrink-0" />
          <span className="text-sm text-red-700">{state.error}</span>
        </div>
      )}
      
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="code" className="block text-sm font-medium text-gray-700 mb-2">
            Código de Verificación (6 dígitos)
          </label>
          <input
            type="text"
            id="code"
            value={code}
            onChange={(e) => handleCodeChange(e.target.value)}
            className={`block w-full text-center text-lg font-mono tracking-widest rounded-md shadow-sm focus:ring-blue-500 ${
              validationError
                ? 'border-red-300 focus:border-red-500'
                : 'border-gray-300 focus:border-blue-500'
            }`}
            placeholder="000000"
            maxLength={6}
            disabled={state.isLoading}
            required
          />
          {validationError && (
            <p className="mt-1 text-sm text-red-600">{validationError}</p>
          )}
          <p className="mt-2 text-xs text-gray-500">
            Revisa tu bandeja de entrada y spam
          </p>
        </div>
        
        <button
          type="submit"
          disabled={state.isLoading || code.length !== 6}
          className="w-full py-2 px-4 border border-transparent rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
        >
          {state.isLoading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Verificando...</span>
            </>
          ) : (
            <span>Verificar Código</span>
          )}
        </button>
        
        <div className="border-t border-gray-200 pt-4">
          <button
            type="button"
            onClick={handleRequestNewCode}
            disabled={isRequestingNewCode || state.isLoading}
            className="w-full py-2 px-4 border border-gray-300 rounded-md shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-blue-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-2"
          >
            {isRequestingNewCode ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Enviando...</span>
              </>
            ) : (
              <>
                <RefreshCw className="w-4 h-4" />
                <span>Solicitar Nuevo Código</span>
              </>
            )}
          </button>
        </div>
        
        <button
          type="button"
          onClick={onBackToLogin}
          disabled={state.isLoading}
          className="w-full py-2 px-4 text-sm text-gray-600 hover:text-gray-800 focus:outline-none disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Volver al Login
        </button>
      </form>
    </div>
  );
}