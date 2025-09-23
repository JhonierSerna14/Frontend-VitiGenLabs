import { useState, useRef } from 'react';
import { 
  Upload, 
  FileText, 
  AlertTriangle, 
  CheckCircle, 
  X, 
  Loader2,
  FileDown 
} from 'lucide-react';
import { apiService, FileInfo } from '../services/api';

interface FileSelectorProps {
  files: FileInfo[];
  selectedFile: string;
  onFileSelect: (fileName: string) => void;
  onFileUploaded?: (fileName: string) => void;
}

export function FileSelector({ files, selectedFile, onFileSelect, onFileUploaded }: FileSelectorProps) {
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [dragOver, setDragOver] = useState(false);
  const [uploadError, setUploadError] = useState<string>('');
  const [uploadSuccess, setUploadSuccess] = useState<string>('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  /**
   * Validates VCF file before upload
   * Supports files up to 4GB in size
   */
  const validateVCFFile = (file: File): string | null => {
    // Validar extensión
    const validExtensions = ['.vcf', '.vcf.gz'];
    const hasValidExtension = validExtensions.some(ext => 
      file.name.toLowerCase().endsWith(ext)
    );
    
    if (!hasValidExtension) {
      return 'El archivo debe tener extensión .vcf o .vcf.gz';
    }
    
    // Validar tamaño (máximo 4GB)
    const maxSize = 4 * 1024 * 1024 * 1024; // 4GB
    if (file.size > maxSize) {
      return 'El archivo es demasiado grande. Máximo 4GB permitido.';
    }
    
    // Validar tamaño mínimo
    if (file.size < 100) {
      return 'El archivo parece estar vacío o dañado.';
    }
    
    return null;
  };

  /**
   * Formats file size in human readable format
   */
  const formatFileSize = (bytes: number): string => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const handleFileUpload = async (file: File) => {
    setUploadError('');
    setUploadSuccess('');
    
    // Validar archivo
    const validationError = validateVCFFile(file);
    if (validationError) {
      setUploadError(validationError);
      return;
    }

    try {
      setIsUploading(true);
      setUploadProgress(0);
      
      // Mostrar información sobre archivos grandes
      const fileSize = formatFileSize(file.size);
      const isLargeFile = file.size > 500 * 1024 * 1024; // 500MB
      
      if (isLargeFile) {
        setUploadSuccess(`Procesando archivo grande (${fileSize}). Esto puede tomar varios minutos...`);
      }
      
      const result = await apiService.uploadFile(file, (progress) => {
        setUploadProgress(progress);
      });
      
      setUploadSuccess(
        `Archivo "${file.name}" (${fileSize}) subido exitosamente. ` +
        `${result.total_genes} genes procesados.`
      );
      
      // Notificar al componente padre
      if (onFileUploaded) {
        onFileUploaded(file.name);
      }
      
      // Auto-seleccionar el archivo recién subido
      onFileSelect(file.name);
      
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 
        error.message || 
        'Error al subir el archivo';
      setUploadError(errorMessage);
    } finally {
      setIsUploading(false);
      setUploadProgress(0);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
    
    const droppedFiles = Array.from(e.dataTransfer.files);
    if (droppedFiles.length > 0) {
      handleFileUpload(droppedFiles[0]);
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    setDragOver(false);
  };

  const handleFileInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles && selectedFiles.length > 0) {
      handleFileUpload(selectedFiles[0]);
    }
    // Limpiar el input para permitir subir el mismo archivo de nuevo si es necesario
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const openFileDialog = () => {
    fileInputRef.current?.click();
  };

  const clearMessages = () => {
    setUploadError('');
    setUploadSuccess('');
  };

  return (
    <div className="space-y-4">
      {/* Área de subida de archivos */}
      <div className="border-2 border-dashed border-gray-300 rounded-lg">
        <div
          className={`p-6 text-center cursor-pointer transition-colors ${
            dragOver 
              ? 'border-blue-500 bg-blue-50' 
              : 'hover:border-gray-400 hover:bg-gray-50'
          } ${isUploading ? 'pointer-events-none opacity-50' : ''}`}
          onDrop={handleDrop}
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onClick={openFileDialog}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".vcf,.vcf.gz"
            onChange={handleFileInputChange}
            className="hidden"
            disabled={isUploading}
          />
          
          {isUploading ? (
            <div className="space-y-4">
              <Loader2 className="w-12 h-12 text-blue-600 mx-auto animate-spin" />
              <div className="space-y-2">
                <p className="text-sm text-gray-600">
                  {uploadProgress < 100 ? 'Subiendo archivo...' : 'Procesando archivo...'}
                </p>
                <div className="w-full bg-gray-200 rounded-full h-3">
                  <div 
                    className={`h-3 rounded-full transition-all duration-300 ${
                      uploadProgress < 100 ? 'bg-blue-600' : 'bg-green-600'
                    }`}
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs text-gray-500">
                  <span>{uploadProgress}% completado</span>
                  {uploadProgress === 100 && (
                    <span className="text-orange-600">Procesando en el servidor...</span>
                  )}
                </div>
                {uploadProgress < 100 && (
                  <p className="text-xs text-gray-400">
                    Para archivos grandes, mantén la conexión estable
                  </p>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-2">
              <Upload className="w-12 h-12 text-gray-400 mx-auto" />
              <div>
                <p className="text-sm font-medium text-gray-900">
                  Haz clic para subir o arrastra un archivo VCF
                </p>
                <p className="text-xs text-gray-600">
                  Máximo 4GB - Archivos .vcf y .vcf.gz soportados
                </p>
                <p className="text-xs text-gray-500">
                  Archivos grandes pueden tomar varios minutos en procesarse
                </p>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mensajes de estado */}
      {uploadError && (
        <div className="flex items-center justify-between p-4 bg-red-50 border border-red-200 rounded-md">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <span className="text-sm text-red-700">{uploadError}</span>
          </div>
          <button
            onClick={clearMessages}
            className="text-red-500 hover:text-red-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {uploadSuccess && (
        <div className="flex items-center justify-between p-4 bg-green-50 border border-green-200 rounded-md">
          <div className="flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-green-500" />
            <span className="text-sm text-green-700">{uploadSuccess}</span>
          </div>
          <button
            onClick={clearMessages}
            className="text-green-500 hover:text-green-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Selector de archivos existentes */}
      {files.length > 0 && (
        <div>
          <label className="block text-sm font-medium text-gray-700 mb-2">
            O selecciona un archivo previamente subido:
          </label>
          <div className="flex items-center gap-2">
            <FileDown className="w-5 h-5 text-blue-600" />
            <select
              value={selectedFile}
              onChange={(e) => onFileSelect(e.target.value)}
              className="block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
            >
              <option value="">Seleccionar archivo</option>
              {files.map((fileInfo) => (
                <option key={fileInfo.collection_name} value={fileInfo.collection_name}>
                  {fileInfo.original_filename}
                </option>
              ))}
            </select>
          </div>
          
          {files.length > 0 && (
            <div className="mt-2 text-xs text-gray-500">
              {files.length} archivo{files.length !== 1 ? 's' : ''} disponible{files.length !== 1 ? 's' : ''}
            </div>
          )}
        </div>
      )}

      {/* Información del archivo seleccionado */}
      {selectedFile && (
        <div className="p-3 bg-blue-50 border border-blue-200 rounded-md">
          <div className="flex items-center space-x-2">
            <FileText className="w-4 h-4 text-blue-600" />
            <span className="text-sm font-medium text-blue-900">
              Archivo seleccionado: {selectedFile}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}