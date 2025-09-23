import { useState, useEffect } from 'react';
import { FileSelector } from './FileSelector';
import { apiService, FileInfo } from '../services/api';
import { NotificationContainer, useNotifications } from './NotificationSystem';

export function UploadView() {
  const [files, setFiles] = useState<FileInfo[]>([]);
  const [selectedFile, setSelectedFile] = useState('');
  const { notifications, addNotification, dismissNotification } = useNotifications();

  useEffect(() => {
    loadFiles();
  }, []);

  const loadFiles = async () => {
    try {
      const uploadedFiles = await apiService.getUploadedFiles();
      setFiles(uploadedFiles);
    } catch (error) {
      console.error('Error al cargar archivos:', error);
      addNotification({
        type: 'error',
        title: 'Error al cargar archivos',
        message: 'No se pudieron cargar los archivos subidos'
      });
    }
  };

  const handleFileUploaded = async (fileName: string) => {
    // Mostrar notificación de éxito
    addNotification({
      type: 'success',
      title: 'Archivo procesado exitosamente',
      message: `El archivo "${fileName}" ha sido procesado y está disponible para análisis`,
      duration: 8000
    });
    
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
        
        <FileSelector
          files={files}
          selectedFile={selectedFile}
          onFileSelect={(collectionName) => setSelectedFile(collectionName)}
          onFileUploaded={handleFileUploaded}
        />
      </div>

      {/* Instrucciones adicionales */}
      <div className="bg-gray-50 border border-gray-200 rounded-lg p-6">
        <h3 className="text-md font-medium text-gray-900 mb-3">Próximos pasos</h3>
        <div className="text-sm text-gray-700 space-y-2">
          <p>• Sube un archivo VCF para comenzar el análisis genético</p>
          <p>• Una vez procesado, el archivo estará disponible en la sección "Mis Archivos"</p>
          <p>• Utiliza la "Búsqueda de Genes" para explorar los datos</p>
          <p>• Los archivos quedan guardados para futuros análisis</p>
        </div>
      </div>

      {/* Notificaciones */}
      <NotificationContainer
        notifications={notifications}
        onDismiss={dismissNotification}
      />
    </div>
  );
}