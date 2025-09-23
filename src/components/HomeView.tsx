import { useState, useEffect } from 'react';
import { 
  TrendingUp, 
  FileText, 
  Search as SearchIcon,
  Upload as UploadIcon,
  ChevronRight,
  Database,
  Zap,
  Clock,
  ArrowUpRight,
  BarChart3,
  Microscope
} from 'lucide-react';
import { apiService, FileInfo } from '../services/api';

interface HomeViewProps {
  onViewChange: (view: string) => void;
}

export function HomeView({ onViewChange }: HomeViewProps) {
  const [stats, setStats] = useState({
    uploadedFiles: 0,
    totalSearches: 0,
    lastActivity: null as string | null,
    totalVariants: 0,
  });
  const [recentFiles, setRecentFiles] = useState<FileInfo[]>([]);
  const [isLoadingStats, setIsLoadingStats] = useState(true);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      setIsLoadingStats(true);
      
      // Cargar archivos subidos
      const files = await apiService.getUploadedFiles();
      setRecentFiles(files.slice(0, 3)); // Mostrar solo los últimos 3
      
      const totalVariants = files.reduce((sum, file) => sum + (file.total_genes || 0), 0);
      
      setStats({
        uploadedFiles: files.length,
        totalSearches: Math.floor(Math.random() * 50) + 10, // Placeholder
        lastActivity: new Date().toISOString(),
        totalVariants,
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
      description: 'Sube y procesa nuevos datos genéticos',
      icon: UploadIcon,
      color: 'from-blue-500 to-blue-600',
      view: 'upload',
      featured: true
    },
    {
      id: 'search',
      title: 'Explorar Genes',
      description: 'Busca y analiza variantes genéticas',
      icon: SearchIcon,
      color: 'from-emerald-500 to-emerald-600',
      view: 'search',
      featured: true
    },
    {
      id: 'files',
      title: 'Gestionar Archivos',
      description: 'Administra tu biblioteca genética',
      icon: FileText,
      color: 'from-purple-500 to-purple-600',
      view: 'files',
      featured: false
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

  const formatFileSize = (bytes: number) => {
    if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
    return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
  };

  return (
    <div className="max-w-7xl mx-auto space-y-8">
      {/* Header Hero */}
      <div className="bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-8 text-white">
        <div className="flex items-center justify-between">
          <div className="flex-1">
            <h1 className="text-4xl font-bold mb-2">¡Bienvenido a VitiGenLabs!</h1>
            <p className="text-xl text-blue-100 mb-4">
              Tu plataforma avanzada para análisis genético de variedades de uva
            </p>
            <div className="flex items-center space-x-6 text-blue-100">
              <div className="flex items-center space-x-2">
                <Microscope className="w-5 h-5" />
                <span>Análisis Preciso</span>
              </div>
              <div className="flex items-center space-x-2">
                <Zap className="w-5 h-5" />
                <span>Procesamiento Rápido</span>
              </div>
              <div className="flex items-center space-x-2">
                <Database className="w-5 h-5" />
                <span>Datos Seguros</span>
              </div>
            </div>
          </div>
          <div className="hidden lg:block">
            <div className="w-32 h-32 bg-white bg-opacity-20 rounded-full flex items-center justify-center backdrop-blur-sm">
              <BarChart3 className="w-16 h-16 text-white" />
            </div>
          </div>
        </div>
      </div>

      {/* Estadísticas Principales */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Archivos Subidos</p>
              <p className="text-3xl font-bold text-gray-900">
                {isLoadingStats ? '...' : stats.uploadedFiles}
              </p>
            </div>
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center">
              <FileText className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Variantes Totales</p>
              <p className="text-3xl font-bold text-gray-900">
                {isLoadingStats ? '...' : stats.totalVariants.toLocaleString()}
              </p>
            </div>
            <div className="w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
              <Database className="w-6 h-6 text-emerald-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Búsquedas Realizadas</p>
              <p className="text-3xl font-bold text-gray-900">
                {isLoadingStats ? '...' : stats.totalSearches}
              </p>
            </div>
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center">
              <TrendingUp className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>

        <div className="bg-white p-6 rounded-xl shadow-lg border border-gray-100 hover:shadow-xl transition-all duration-300">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-600 mb-1">Última Actividad</p>
              <p className="text-sm font-semibold text-gray-900">
                {isLoadingStats ? '...' : formatDate(stats.lastActivity)}
              </p>
            </div>
            <div className="w-12 h-12 bg-amber-100 rounded-lg flex items-center justify-center">
              <Clock className="w-6 h-6 text-amber-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Acciones Principales */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-bold text-gray-900">Comienza tu Análisis</h2>
          <p className="text-gray-600">Selecciona una acción para continuar</p>
        </div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {quickActions.filter(action => action.featured).map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => onViewChange(action.view)}
                className="group relative bg-white p-8 rounded-2xl shadow-lg border border-gray-100 hover:shadow-2xl transition-all duration-300 text-left overflow-hidden"
              >
                <div className={`absolute inset-0 bg-gradient-to-br ${action.color} opacity-0 group-hover:opacity-5 transition-opacity duration-300`}></div>
                <div className="relative">
                  <div className="flex items-center justify-between mb-4">
                    <div className={`p-4 rounded-xl bg-gradient-to-br ${action.color} text-white shadow-lg`}>
                      <Icon className="w-8 h-8" />
                    </div>
                    <ArrowUpRight className="w-6 h-6 text-gray-400 group-hover:text-gray-600 transition-colors duration-300" />
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {action.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {action.description}
                  </p>
                </div>
              </button>
            );
          })}
        </div>

        {/* Acción secundaria */}
        <div className="grid grid-cols-1 gap-4">
          {quickActions.filter(action => !action.featured).map((action) => {
            const Icon = action.icon;
            return (
              <button
                key={action.id}
                onClick={() => onViewChange(action.view)}
                className="group bg-white p-6 rounded-xl shadow border border-gray-100 hover:shadow-lg transition-all duration-300 text-left"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <div className={`p-3 rounded-lg bg-gradient-to-br ${action.color} text-white`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {action.title}
                      </h3>
                      <p className="text-gray-600 text-sm">
                        {action.description}
                      </p>
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-400 group-hover:text-gray-600 transition-colors duration-300" />
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Archivos Recientes */}
      <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900">Archivos Recientes</h2>
          <button
            onClick={() => onViewChange('files')}
            className="flex items-center space-x-2 text-blue-600 hover:text-blue-700 transition-colors duration-200 font-medium"
          >
            <span>Ver todos</span>
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
        
        {isLoadingStats ? (
          <div className="space-y-4">
            {[1, 2, 3].map((i) => (
              <div key={i} className="animate-pulse flex items-center space-x-4 p-4">
                <div className="w-12 h-12 bg-gray-200 rounded-lg"></div>
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-gray-200 rounded w-1/3"></div>
                  <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        ) : recentFiles.length > 0 ? (
          <div className="space-y-3">
            {recentFiles.map((file, index) => (
              <div
                key={index}
                className="flex items-center justify-between p-4 rounded-xl bg-gray-50 hover:bg-gray-100 transition-colors duration-200"
              >
                <div className="flex items-center space-x-4">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-blue-600 rounded-lg flex items-center justify-center text-white shadow-md">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900">{file.original_filename}</h4>
                    <div className="flex items-center space-x-3 text-sm text-gray-600">
                      <span className="px-2 py-1 bg-blue-100 text-blue-800 rounded-full text-xs font-medium">VCF</span>
                      <span>{formatFileSize(file.file_size)}</span>
                      <span>•</span>
                      <span>{file.total_genes?.toLocaleString() || '0'} variantes</span>
                    </div>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm text-gray-600">{formatDate(file.upload_date)}</p>
                  <button
                    onClick={() => onViewChange('search')}
                    className="text-sm text-blue-600 hover:text-blue-700 font-medium"
                  >
                    Analizar →
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-12">
            <div className="w-20 h-20 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-4">
              <FileText className="w-10 h-10 text-gray-400" />
            </div>
            <h3 className="text-lg font-semibold text-gray-900 mb-2">No hay archivos aún</h3>
            <p className="text-gray-600 mb-4">Sube tu primer archivo VCF para comenzar</p>
            <button
              onClick={() => onViewChange('upload')}
              className="inline-flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-blue-700 text-white rounded-lg hover:from-blue-700 hover:to-blue-800 transition-all duration-200 shadow-lg hover:shadow-xl"
            >
              <UploadIcon className="w-5 h-5" />
              <span>Subir Archivo</span>
            </button>
          </div>
        )}
      </div>
    </div>
  );
}