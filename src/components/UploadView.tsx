import { useState, useEffect } from 'react';
import { FileSelector } from './FileSelector';
import { apiService } from '../services/api';

export function UploadView() {
  const [files, setFiles] = useState<string[]>([]);
  const [selectedFile, setSelectedFile] = useState('');
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    try {
      setIsLoadingFiles(true);
      const uploadedFiles = await apiService.getUploadedFiles();
      setFiles(uploadedFiles);
    } catch (error) {
      console.error('Error al cargar archivos:', error);
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleFileUploaded = async () => {
    // Recargar la lista de archivos
    await loadFiles();
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Subir Archivos</h1>
        <p className="mt-1 text-sm text-gray-600">
          Sube archivos VCF para análisis genético de variedades de uva
        </p>
      </div>

      {/* Información sobre archivos VCF */}
      <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
        <h2 className="text-lg font-medium text-blue-900 mb-3">Sobre los archivos VCF</h2>
        <div className="text-sm text-blue-800 space-y-2">
          <p>• Los archivos VCF (Variant Call Format) contienen información sobre variaciones genéticas</p>
          <p>• Formatos soportados: .vcf, .vcf.gz</p>
          <p>• Tamaño máximo: 4GB por archivo</p>
          <p>• Los archivos grandes pueden tomar varios minutos en procesarse</p>
          <p>• Recomendamos una conexión estable para archivos superiores a 500MB</p>
        </div>
      </div>

      {/* Componente de subida */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-6">Subir Nuevo Archivo</h2>
        
        {isLoadingFiles ? (
          <div className="flex items-center justify-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
            <span className="ml-2 text-gray-600">Cargando archivos...</span>
          </div>
        ) : (
          <FileSelector
            files={files}
            selectedFile={selectedFile}
            onFileSelect={setSelectedFile}
            onFileUploaded={handleFileUploaded}
          />
        )}
      </div>

      {/* Lista de archivos subidos */}
      {files.length > 0 && (
        <div className="bg-white shadow rounded-lg">
          <div className="px-6 py-4 border-b border-gray-200">
            <h2 className="text-lg font-medium text-gray-900">Archivos Subidos</h2>
          </div>
          <div className="px-6 py-4">
            <div className="space-y-3">
              {files.map((fileName, index) => (
                <div
                  key={index}
                  className={`p-4 border rounded-lg cursor-pointer transition-colors ${
                    selectedFile === fileName
                      ? 'border-blue-500 bg-blue-50'
                      : 'border-gray-200 hover:bg-gray-50'
                  }`}
                  onClick={() => setSelectedFile(fileName)}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-8 h-8 bg-green-100 rounded-full flex items-center justify-center">
                        <span className="text-green-600 text-xs font-bold">VCF</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-gray-900">{fileName}</p>
                        <p className="text-xs text-gray-500">Archivo VCF procesado</p>
                      </div>
                    </div>
                    {selectedFile === fileName && (
                      <div className="text-xs text-blue-600 font-medium">Seleccionado</div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* Instrucciones adicionales */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Próximos pasos</h3>
        <div className="text-sm text-gray-700 space-y-2">
          {selectedFile ? (
            <>
              <p>✓ Archivo "{selectedFile}" seleccionado</p>
              <p>• Dirígete a la sección "Buscar Genes" para explorar los datos</p>
              <p>• Utiliza los filtros para encontrar variaciones específicas</p>
            </>
          ) : (
            <>
              <p>• Sube un archivo VCF o selecciona uno existente</p>
              <p>• Una vez procesado, podrás buscar y analizar los datos genéticos</p>
              <p>• Los archivos quedan guardados para futuros análisis</p>
            </>
          )}
        </div>
      </div>
    </div>
  );
}