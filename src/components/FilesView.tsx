import { useState, useEffect } from 'react';
import { 
  FileText, 
  Trash2, 
  Download, 
  Search,
  RefreshCw,
  Calendar,
  HardDrive,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { apiService, FileInfo } from '../services/api';

interface FilesViewProps {
  onViewChange: (view: string) => void;
}

export function FilesView({ onViewChange }: FilesViewProps) {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string>('');
  const [selectedFiles, setSelectedFiles] = useState<Set<string>>(new Set());
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    try {
      setIsLoading(true);
      setError('');
      const fileInfos = await apiService.getUploadedFiles();
      setFiles(fileInfos);
    } catch (error) {
      console.error('Error al cargar archivos:', error);
      setError('Error al cargar la lista de archivos');
    } finally {
      setIsLoading(false);
    }
  };

  const handleFileSelect = (collectionName: string) => {
    const newSelected = new Set(selectedFiles);
    if (newSelected.has(collectionName)) {
      newSelected.delete(collectionName);
    } else {
      newSelected.add(collectionName);
    }
    setSelectedFiles(newSelected);
  };

  const handleSelectAll = () => {
    if (selectedFiles.size === files.length) {
      setSelectedFiles(new Set());
    } else {
      setSelectedFiles(new Set(files.map(f => f.collection_name)));
    }
  };

  const handleDeleteFile = async (collectionName: string) => {
    if (!confirm(`¿Estás seguro de que quieres eliminar el archivo "${files.find(f => f.collection_name === collectionName)?.original_filename}"?`)) {
      return;
    }

    try {
      setIsDeleting(true);
      await apiService.deleteFile(collectionName);
      await loadFiles(); // Recargar la lista
      setSelectedFiles(new Set()); // Limpiar selección
    } catch (error) {
      console.error('Error al eliminar archivo:', error);
      setError('Error al eliminar el archivo');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleDeleteSelected = async () => {
    if (selectedFiles.size === 0) return;

    const selectedFileNames = Array.from(selectedFiles).map(collectionName => 
      files.find(f => f.collection_name === collectionName)?.original_filename
    ).filter(Boolean);

    if (!confirm(`¿Estás seguro de que quieres eliminar ${selectedFiles.size} archivo(s)?\n${selectedFileNames.join(', ')}`)) {
      return;
    }

    try {
      setIsDeleting(true);
      await apiService.deleteMultipleFiles(Array.from(selectedFiles));
      await loadFiles(); // Recargar la lista
      setSelectedFiles(new Set()); // Limpiar selección
    } catch (error) {
      console.error('Error al eliminar archivos:', error);
      setError('Error al eliminar los archivos seleccionados');
    } finally {
      setIsDeleting(false);
    }
  };

  const handleSearchWithFile = () => {
    // Aquí podrías pasar el archivo seleccionado al componente de búsqueda
    onViewChange('search');
  };

  const formatFileSize = (bytes?: number) => {
    if (!bytes) return 'N/A';
    
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(1024));
    return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
  };

  const formatDate = (dateString?: string) => {
    if (!dateString) return 'N/A';
    
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isLoading) {
    return (
      <div className="max-w-6xl mx-auto">
        <div className="flex items-center justify-center py-12">
          <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
          <span className="ml-2 text-gray-600">Cargando archivos...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900">Mis Archivos</h1>
          <p className="mt-1 text-sm text-gray-600">
            Gestiona tus archivos VCF subidos y sus datos genéticos
          </p>
        </div>
        <div className="flex space-x-3">
          <button
            onClick={loadFiles}
            disabled={isLoading}
            className="flex items-center space-x-2 px-4 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
          <button
            onClick={() => onViewChange('upload')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700"
          >
            <FileText className="w-4 h-4" />
            <span>Subir Archivo</span>
          </button>
        </div>
      </div>

      {/* Estadísticas rápidas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <FileText className="w-8 h-8 text-blue-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Total Archivos</p>
              <p className="text-2xl font-bold text-gray-900">{files.length}</p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <HardDrive className="w-8 h-8 text-green-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Espacio Total</p>
              <p className="text-2xl font-bold text-gray-900">
                {formatFileSize(files.reduce((acc, file) => acc + (file.file_size || 0), 0))}
              </p>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-6 rounded-lg shadow">
          <div className="flex items-center">
            <Search className="w-8 h-8 text-purple-600" />
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-600">Genes Totales</p>
              <p className="text-2xl font-bold text-gray-900">
                {files.reduce((acc, file) => acc + (file.total_genes || 0), 0).toLocaleString()}
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Error */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* Lista de archivos */}
      <div className="bg-white shadow rounded-lg overflow-hidden">
        <div className="px-6 py-4 border-b border-gray-200">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-medium text-gray-900">Archivos VCF</h2>
            {files.length > 0 && (
              <div className="flex items-center space-x-4">
                <label className="flex items-center space-x-2">
                  <input
                    type="checkbox"
                    checked={selectedFiles.size === files.length && files.length > 0}
                    onChange={handleSelectAll}
                    className="rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                  />
                  <span className="text-sm text-gray-600">Seleccionar todos</span>
                </label>
                {selectedFiles.size > 0 && (
                  <div className="flex space-x-2">
                    <button className="flex items-center space-x-1 px-3 py-1 text-sm text-green-600 hover:text-green-700">
                      <Download className="w-4 h-4" />
                      <span>Descargar ({selectedFiles.size})</span>
                    </button>
                    <button 
                      onClick={handleDeleteSelected}
                      disabled={isDeleting}
                      className="flex items-center space-x-1 px-3 py-1 text-sm text-red-600 hover:text-red-700 disabled:opacity-50"
                    >
                      <Trash2 className="w-4 h-4" />
                      <span>Eliminar ({selectedFiles.size})</span>
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        {files.length === 0 ? (
          <div className="text-center py-12">
            <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500 mb-2">No hay archivos subidos</p>
            <button
              onClick={() => onViewChange('upload')}
              className="text-blue-600 hover:text-blue-500 text-sm"
            >
              Subir tu primer archivo VCF
            </button>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Archivo
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Tamaño
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Genes
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Fecha
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Acciones
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {files.map((file) => (
                  <tr key={file.collection_name} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="flex items-center">
                        <input
                          type="checkbox"
                          checked={selectedFiles.has(file.collection_name)}
                          onChange={() => handleFileSelect(file.collection_name)}
                          className="mr-3 rounded border-gray-300 text-blue-600 focus:ring-blue-500"
                        />
                        <div className="flex items-center space-x-3">
                          <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                            <FileText className="w-4 h-4 text-green-600" />
                          </div>
                          <div>
                            <p className="text-sm font-medium text-gray-900">{file.original_filename}</p>
                            <p className="text-xs text-gray-500">Archivo VCF</p>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatFileSize(file.file_size)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {file.total_genes?.toLocaleString() || 'N/A'}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex items-center space-x-1">
                        <Calendar className="w-4 h-4 text-gray-400" />
                        <span>{formatDate(file.upload_date)}</span>
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      <div className="flex space-x-2">
                        <button
                          onClick={() => handleSearchWithFile()}
                          className="flex items-center space-x-1 px-3 py-1 text-blue-600 hover:text-blue-700 border border-blue-200 rounded hover:bg-blue-50"
                        >
                          <Search className="w-3 h-3" />
                          <span>Buscar</span>
                        </button>
                        <button className="flex items-center space-x-1 px-3 py-1 text-green-600 hover:text-green-700 border border-green-200 rounded hover:bg-green-50">
                          <Download className="w-3 h-3" />
                          <span>Descargar</span>
                        </button>
                        <button 
                          onClick={() => handleDeleteFile(file.collection_name)}
                          disabled={isDeleting}
                          className="flex items-center space-x-1 px-3 py-1 text-red-600 hover:text-red-700 border border-red-200 rounded hover:bg-red-50 disabled:opacity-50"
                        >
                          <Trash2 className="w-3 h-3" />
                          <span>Eliminar</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}