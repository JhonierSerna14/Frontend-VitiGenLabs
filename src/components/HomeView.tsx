import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  FileText, 
  Activity,
  Search as SearchIcon,
  Upload as UploadIcon,
  ChevronRight
} from 'lucide-react';
import { apiService } from '../services/api';

interface HomeViewProps {
  onViewChange: (view: string) => void;
}

export function HomeView({ onViewChange }: HomeViewProps) {
  const [stats, setStats] = useState({
    uploadedFiles: 0,
    totalSearches: 0,
    lastActivity: null as string | null,
  });
  const [recentFiles, setRecentFiles] = useState<string[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoadingStats(true);
      
      // Cargar archivos subidos
      const files = await apiService.getUploadedFiles();
      setRecentFiles(files.slice(0, 5)); // Mostrar solo los últimos 5
      
      setStats({
        uploadedFiles: files.length,
        totalSearches: Math.floor(Math.random() * 50) + 10, // Placeholder
        lastActivity: new Date().toISOString(),
      });
    } catch (error) {
      console.error('Error al cargar datos del dashboard:', error);
    } finally {
      setIsLoadingStats(false);
    }
  };

  const quickActions = [
    {
      id: 'upload',
      title: 'Subir Archivo VCF',
      description: 'Sube un nuevo archivo para análisis genético',
      icon: UploadIcon,
      color: 'bg-blue-500',
      view: 'upload'
    },
    {
      id: 'search',
      title: 'Buscar Genes',
      description: 'Explora y filtra datos genéticos',
      icon: SearchIcon,
      color: 'bg-green-500',
      view: 'search'
    },
    {
      id: 'files',
      title: 'Ver Mis Archivos',
      description: 'Gestiona tus archivos subidos',
      icon: FileText,
      color: 'bg-purple-500',
      view: 'files'
    },
  ];

  const formatDate = (dateString: string | null) => {
    if (!dateString) return 'Nunca';
    return new Date(dateString).toLocaleDateString('es-ES', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  return (
    <div className="space-y-8">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Panel de Control</h1>
        <p className="mt-1 text-sm text-gray-600">
          Bienvenido a VitiGenLabs - Tu plataforma de análisis genético
        </p>
      </div>

      {/* Estadísticas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <FileText className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Archivos Subidos
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {isLoadingStats ? '...' : stats.uploadedFiles}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <TrendingUp className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Búsquedas Realizadas
                  </dt>
                  <dd className="text-lg font-medium text-gray-900">
                    {isLoadingStats ? '...' : stats.totalSearches}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white overflow-hidden shadow rounded-lg">
          <div className="p-5">
            <div className="flex items-center">
              <div className="flex-shrink-0">
                <Activity className="h-6 w-6 text-gray-400" />
              </div>
              <div className="ml-5 w-0 flex-1">
                <dl>
                  <dt className="text-sm font-medium text-gray-500 truncate">
                    Última Actividad
                  </dt>
                  <dd className="text-sm font-medium text-gray-900">
                    {isLoadingStats ? '...' : formatDate(stats.lastActivity)}
                  </dd>
                </dl>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Acciones rápidas */}
      <div>
        <h2 className="text-lg font-medium text-gray-900 mb-4">Acciones Rápidas</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => onViewChange(action.view)}
                className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow border border-gray-200 text-left group"
              >
                <div className="flex items-center justify-between">
                  <div className={`p-3 rounded-lg ${action.color} text-white`}>
                    <Icon className="w-6 h-6" />
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600" />
                </div>
                <h3 className="mt-4 text-lg font-medium text-gray-900">
                  {action.title}
                </h3>
                <p className="mt-1 text-sm text-gray-600">
                  {action.description}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Archivos recientes */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-900">Archivos Recientes</h2>
          <button
            onClick={() => onViewChange('files')}
            className="text-sm text-blue-600 hover:text-blue-500"
          >
            Ver todos
          </button>
        </div>
        <div className="bg-white shadow rounded-lg">
          {isLoadingStats ? (
            <div className="p-6 text-center">
              <div className="animate-pulse">
                <div className="h-4 bg-gray-200 rounded w-3/4 mx-auto mb-2"></div>
                <div className="h-4 bg-gray-200 rounded w-1/2 mx-auto"></div>
              </div>
            </div>
          ) : recentFiles.length > 0 ? (
            <ul className="divide-y divide-gray-200">
              {recentFiles.map((file, index) => (
                <li key={index} className="p-4 hover:bg-gray-50">
                  <div className="flex items-center space-x-3">
                    <FileText className="w-5 h-5 text-gray-400" />
                    <span className="text-sm font-medium text-gray-900">{file}</span>
                    <span className="text-xs text-gray-500">VCF</span>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <div className="p-6 text-center">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">No hay archivos subidos aún</p>
              <button
                onClick={() => onViewChange('upload')}
                className="mt-2 text-blue-600 hover:text-blue-500 text-sm"
              >
                Subir tu primer archivo
              </button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}