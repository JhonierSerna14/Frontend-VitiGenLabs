import { useState, useEffect } from 'react';
import { 
  Search, 
  ChevronLeft,
  ChevronRight, 
  FileText,
  AlertTriangle, 
  Loader2,
  Table,
  Filter
} from 'lucide-react';
import { apiService, FileInfo } from '../services/api';
import { GeneResult } from '../types';
import { EnhancedGeneTable } from './EnhancedGeneTable';
import { FileSelector } from './FileSelector';

export function GeneSearchView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<FileInfo[]>([]);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [results, setResults] = useState<GeneResult[]>([]);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);
  const [error, setError] = useState<string>('');
  const [hasSearched, setHasSearched] = useState(false);
  const [sortBy, setSortBy] = useState<string>('chrom');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('asc');
  const [viewMode, setViewMode] = useState<'search' | 'table'>('table');

  useEffect(() => {
    fetchUploadedFiles();
  }, []);

  // Cargar datos automáticamente cuando se selecciona un archivo
  useEffect(() => {
    if (selectedFileName && !hasSearched) {
      handleSearch(1);
    }
  }, [selectedFileName]);

  const fetchUploadedFiles = async () => {
    try {
      setIsLoadingFiles(true);
      const fileInfos = await apiService.getUploadedFiles();
      setUploadedFiles(fileInfos);
      
      // Auto-seleccionar el primer archivo si hay alguno
      if (fileInfos.length > 0 && !selectedFileName) {
        setSelectedFileName(fileInfos[0].collection_name);
      }
    } catch (error) {
      console.error('Error fetching files:', error);
      setError('Error al cargar los archivos disponibles');
    } finally {
      setIsLoadingFiles(false);
    }
  };

  const handleSearch = async (page: number = 1) => {
    if (!selectedFileName) {
      setError('Por favor seleccione un archivo para buscar');
      return;
    }
    
    try {
      setIsLoading(true);
      setError('');
      setHasSearched(true);
      
      const response = await apiService.searchGenes(
        searchQuery || '',
        page,
        perPage,
        selectedFileName,
        sortBy || 'chrom',
        sortOrder
      );
      
      setResults(response.genes || []);
      setCurrentPage(response.page);
    } catch (error) {
      console.error('Error searching genes:', error);
      setError('Error al buscar genes. Por favor intente nuevamente.');
    } finally {
      setIsLoading(false);
    }
  };

  const handleSort = (column: string) => {
    if (sortBy === column) {
      setSortOrder(sortOrder === 'asc' ? 'desc' : 'asc');
    } else {
      setSortBy(column);
      setSortOrder('asc');
    }
    handleSearch(1);
  };

  const handlePageChange = (page: number) => {
    if (page >= 1 && !isLoading) {
      handleSearch(page);
    }
  };

  const handleFileSelect = (fileName: string) => {
    setSelectedFileName(fileName);
    setResults([]);
    setHasSearched(false);
    setCurrentPage(1);
    setError('');
    setSearchQuery('');
    // Los datos se cargarán automáticamente por el useEffect
  };

  if (isLoadingFiles) {
    return (
      <div className="flex items-center justify-center min-h-96">
        <div className="text-center">
          <Loader2 className="w-8 h-8 animate-spin mx-auto text-blue-600" />
          <p className="mt-2 text-gray-600">Cargando archivos disponibles...</p>
        </div>
      </div>
    );
  }

  if (uploadedFiles.length === 0) {
    return (
      <div className="text-center py-12">
        <FileText className="w-16 h-16 mx-auto text-gray-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">No hay archivos disponibles</h2>
        <p className="text-gray-600 mb-6">
          Necesitas subir un archivo VCF antes de poder buscar genes.
        </p>
        <p className="text-sm text-gray-500">
          Ve a la sección "Subir Archivo" para comenzar.
        </p>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header mejorado */}
      <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-xl p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold">Búsqueda de Variantes Genéticas</h1>
            <p className="mt-2 text-blue-100">
              Explora y analiza datos genéticos de tus archivos VCF procesados
            </p>
          </div>
          <div className="hidden md:block">
            <Search className="w-16 h-16 text-blue-200" />
          </div>
        </div>
      </div>

      {/* Selector de archivos mejorado - solo cuando no hay archivo seleccionado */}
      {!selectedFileName && (
        <div className="bg-white shadow-lg rounded-xl p-6 border border-gray-200">
          <div className="flex items-center space-x-3 mb-4">
            <FileText className="w-6 h-6 text-blue-600" />
            <h2 className="text-xl font-semibold text-gray-900">Seleccionar Archivo para Análisis</h2>
          </div>
          <FileSelector
            files={uploadedFiles}
            selectedFile={selectedFileName}
            onFileSelect={handleFileSelect}
          />
        </div>
      )}

      {selectedFileName && (
        <>
          {/* Panel de búsqueda mejorado */}
          <div className="bg-white shadow-lg rounded-xl overflow-hidden border border-gray-200">
            <div className="bg-gradient-to-r from-gray-50 to-blue-50 px-6 py-4 border-b border-gray-200">
              <div className="flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                    <Search className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h2 className="text-lg font-semibold text-gray-900">
                      Análisis de Genes
                    </h2>
                    <div className="flex items-center space-x-2">
                      <p className="text-sm text-gray-600">Archivo: {selectedFileName}</p>
                      <button
                        onClick={() => setSelectedFileName('')}
                        className="text-xs text-blue-600 hover:text-blue-700 underline"
                      >
                        Cambiar
                      </button>
                    </div>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => setViewMode('search')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                      viewMode === 'search' 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                    }`}
                  >
                    <Search className="w-4 h-4" />
                    <span>Búsqueda</span>
                  </button>
                  <button
                    onClick={() => setViewMode('table')}
                    className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-all duration-200 ${
                      viewMode === 'table' 
                        ? 'bg-blue-600 text-white shadow-lg' 
                        : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-300'
                    }`}
                  >
                    <Table className="w-4 h-4" />
                    <span>Tabla</span>
                  </button>
                </div>
              </div>
            </div>

            <div className="p-6">
              {viewMode === 'search' && (
                <div className="space-y-4">
                  <div className="flex gap-3">
                    <div className="flex-1">
                      <div className="relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                        <input
                          type="text"
                          value={searchQuery}
                          onChange={(e) => setSearchQuery(e.target.value)}
                          placeholder="Buscar por cromosoma (ej: chr1), posición, ID de variante..."
                          className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent transition-all duration-200"
                          onKeyPress={(e) => e.key === 'Enter' && handleSearch(1)}
                        />
                      </div>
                    </div>
                    <button
                      onClick={() => handleSearch(1)}
                      disabled={isLoading}
                      className="px-6 py-3 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 transition-all duration-200 shadow-md hover:shadow-lg"
                    >
                      {isLoading ? (
                        <Loader2 className="w-5 h-5 animate-spin" />
                      ) : (
                        <Search className="w-5 h-5" />
                      )}
                      <span>{isLoading ? 'Buscando...' : 'Buscar'}</span>
                    </button>
                  </div>
                  
                  {/* Sugerencias de búsqueda */}
                  <div className="bg-blue-50 rounded-lg p-4">
                    <h4 className="text-sm font-medium text-blue-900 mb-2">💡 Sugerencias de búsqueda:</h4>
                    <div className="text-sm text-blue-800 space-y-1">
                      <p>• <strong>Por cromosoma:</strong> chr1, chr2, chrX, chrY</p>
                      <p>• <strong>Por posición:</strong> 1000000 (posición específica)</p>
                      <p>• <strong>Por ID:</strong> rs1234567 (identificador SNP)</p>
                      <p>• <strong>Por alelos:</strong> A, T, G, C</p>
                    </div>
                  </div>
                </div>
              )}

              {viewMode === 'table' && (
                <div className="text-center py-4">
                  <p className="text-gray-500 text-sm">
                    {hasSearched ? 'Datos cargados automáticamente' : 'Los datos se cargarán automáticamente al seleccionar un archivo'}
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Mensajes de error mejorados */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4">
              <div className="flex items-center space-x-3">
                <AlertTriangle className="w-5 h-5 text-red-500 flex-shrink-0" />
                <div>
                  <h4 className="text-sm font-medium text-red-900">Error en la búsqueda</h4>
                  <p className="text-sm text-red-700 mt-1">{error}</p>
                </div>
              </div>
            </div>
          )}

          {/* Estado sin resultados mejorado */}
          {(!results || results.length === 0) && !isLoading && (
            <div className="bg-white rounded-lg shadow-lg p-12 text-center border border-gray-200">
              <Filter className="w-16 h-16 mx-auto mb-4 text-gray-400" />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No se encontraron resultados</h3>
              <p className="text-gray-600 mb-4">
                No hay variantes que coincidan con los criterios de búsqueda.
              </p>
              {searchQuery && (
                <div className="bg-gray-50 rounded-lg p-4 max-w-md mx-auto">
                  <p className="text-sm text-gray-700">
                    <strong>Término buscado:</strong> "{searchQuery}"
                  </p>
                  <p className="text-sm text-gray-600 mt-2">
                    Intenta con diferentes términos o revisa la sintaxis de búsqueda.
                  </p>
                </div>
              )}
            </div>
          )}

          {/* Resultados con tabla mejorada */}
          {(results && results.length > 0) && (
            <div className="space-y-4">
              <EnhancedGeneTable
                genes={results}
                sortBy={sortBy}
                sortOrder={sortOrder}
                onSort={handleSort}
              />

              {/* Paginación con controles */}
              <div className="bg-white rounded-lg shadow border border-gray-200 px-6 py-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-4">
                    <span className="text-sm text-gray-600">
                      Página <strong>{currentPage}</strong>
                    </span>
                    <span className="text-sm text-gray-600">
                      Mostrando <strong>{results.length}</strong> resultados
                    </span>
                    <div className="flex items-center space-x-2">
                      <span className="text-sm text-gray-600">Por página:</span>
                      <select
                        value={perPage}
                        onChange={(e) => {
                          setPerPage(Number(e.target.value));
                          setCurrentPage(1);
                          handleSearch(1);
                        }}
                        className="border border-gray-300 rounded px-2 py-1 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value={10}>10</option>
                        <option value={25}>25</option>
                        <option value={50}>50</option>
                        <option value={100}>100</option>
                      </select>
                    </div>
                  </div>

                  <div className="flex items-center space-x-2">
                    <button
                      onClick={() => handlePageChange(currentPage - 1)}
                      disabled={currentPage === 1}
                      className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeft className="w-4 h-4 mr-1" />
                      Anterior
                    </button>
                    
                    <span className="px-3 py-2 text-sm font-medium bg-blue-600 text-white border border-blue-600 rounded-md">
                      {currentPage}
                    </span>

                    <button
                      onClick={() => handlePageChange(currentPage + 1)}
                      disabled={results.length < perPage}
                      className="flex items-center px-3 py-2 text-sm font-medium text-gray-500 bg-white border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      Siguiente
                      <ChevronRight className="w-4 h-4 ml-1" />
                    </button>
                  </div>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}