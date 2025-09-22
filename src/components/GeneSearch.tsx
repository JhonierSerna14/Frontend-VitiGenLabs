import { useState, useEffect } from 'react';
import { 
  Search, 
  RefreshCw, 
  Download,
  ChevronLeft,
  ChevronRight,
  FileText,
  AlertTriangle,
  Loader2
} from 'lucide-react';
import { apiService, GeneSearchResponse } from '../services/api';
import { GeneResult } from '../types';
import { GeneTable } from './GeneTable';
import { FileSelector } from './FileSelector';

export function GeneSearchView() {
  const [searchQuery, setSearchQuery] = useState('');
  const [uploadedFiles, setUploadedFiles] = useState<string[]>([]);
  const [selectedFileName, setSelectedFileName] = useState('');
  const [results, setResults] = useState<GeneResult[]>([]);
  const [totalResults, setTotalResults] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [perPage, setPerPage] = useState(25);
  const [totalPages, setTotalPages] = useState(0);
  const [isLoading, setIsLoading] = useState(false);
  const [isLoadingFiles, setIsLoadingFiles] = useState(true);
  const [error, setError] = useState<string>('');
  const [hasSearched, setHasSearched] = useState(false);

  useEffect(() => {
    fetchUploadedFiles();
  }, []);

  const fetchUploadedFiles = async () => {
    try {
      setIsLoadingFiles(true);
      const fileNames = await apiService.getUploadedFiles();
      setUploadedFiles(fileNames);
      
      // Auto-seleccionar el primer archivo si hay alguno
      if (fileNames.length > 0 && !selectedFileName) {
        setSelectedFileName(fileNames[0]);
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
      
      const response: GeneSearchResponse = await apiService.searchGenes(
        searchQuery || undefined,
        page,
        perPage,
        selectedFileName
      );
      
      setResults(response.genes || []);
      setTotalResults(response.total || 0);
      setCurrentPage(response.page || page);
      setTotalPages(response.total_pages || 0);
      
    } catch (error: any) {
      const errorMessage = error.response?.data?.detail || 'Error al realizar la búsqueda';
      setError(errorMessage);
      setResults([]);
      setTotalResults(0);
    } finally {
      setIsLoading(false);
    }
  };

  const handlePageChange = (newPage: number) => {
    if (newPage >= 1 && newPage <= totalPages) {
      setCurrentPage(newPage);
      handleSearch(newPage);
    }
  };

  const handlePerPageChange = (newPerPage: number) => {
    setPerPage(newPerPage);
    setCurrentPage(1);
    handleSearch(1);
  };

  const handleFileSelect = (fileName: string) => {
    setSelectedFileName(fileName);
    // Limpiar resultados anteriores cuando cambia el archivo
    setResults([]);
    setTotalResults(0);
    setCurrentPage(1);
    setHasSearched(false);
    setError('');
  };

  const handleRefresh = () => {
    if (hasSearched) {
      handleSearch(currentPage);
    }
    fetchUploadedFiles();
  };

  const handleFileUploaded = async () => {
    await fetchUploadedFiles();
  };

  const renderPagination = () => {
    if (totalPages <= 1) return null;

    const pageNumbers = [];
    const maxVisiblePages = 5;
    
    let startPage = Math.max(1, currentPage - Math.floor(maxVisiblePages / 2));
    let endPage = Math.min(totalPages, startPage + maxVisiblePages - 1);
    
    if (endPage - startPage + 1 < maxVisiblePages) {
      startPage = Math.max(1, endPage - maxVisiblePages + 1);
    }

    for (let i = startPage; i <= endPage; i++) {
      pageNumbers.push(i);
    }

    return (
      <div className="flex items-center justify-between px-4 py-3 bg-white border-t border-gray-200 sm:px-6">
        <div className="flex items-center justify-between w-full">
          <div className="flex items-center space-x-2">
            <span className="text-sm text-gray-700">
              Mostrando {Math.min((currentPage - 1) * perPage + 1, totalResults)} a {Math.min(currentPage * perPage, totalResults)} de {totalResults} resultados
            </span>
            <select
              value={perPage}
              onChange={(e) => handlePerPageChange(Number(e.target.value))}
              className="ml-2 border border-gray-300 rounded-md px-2 py-1 text-sm"
            >
              <option value={10}>10 por página</option>
              <option value={25}>25 por página</option>
              <option value={50}>50 por página</option>
              <option value={100}>100 por página</option>
            </select>
          </div>
          
          <div className="flex items-center space-x-1">
            <button
              onClick={() => handlePageChange(currentPage - 1)}
              disabled={currentPage === 1}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            
            {pageNumbers.map((pageNum) => (
              <button
                key={pageNum}
                onClick={() => handlePageChange(pageNum)}
                className={`px-3 py-2 border rounded-md text-sm font-medium ${
                  pageNum === currentPage
                    ? 'bg-blue-600 text-white border-blue-600'
                    : 'text-gray-500 border-gray-300 hover:text-gray-700'
                }`}
              >
                {pageNum}
              </button>
            ))}
            
            <button
              onClick={() => handlePageChange(currentPage + 1)}
              disabled={currentPage === totalPages}
              className="px-3 py-2 border border-gray-300 rounded-md text-sm font-medium text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-3xl font-bold text-gray-900">Búsqueda de Genes</h1>
        <p className="mt-1 text-sm text-gray-600">
          Explora y filtra datos genéticos de tus archivos VCF
        </p>
      </div>

      {/* Selector de archivos */}
      <div className="bg-white shadow rounded-lg p-6">
        <h2 className="text-lg font-medium text-gray-900 mb-4">Seleccionar Archivo</h2>
        
        {isLoadingFiles ? (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
            <span className="ml-2 text-gray-600">Cargando archivos...</span>
          </div>
        ) : (
          <FileSelector
            files={uploadedFiles}
            selectedFile={selectedFileName}
            onFileSelect={handleFileSelect}
            onFileUploaded={handleFileUploaded}
          />
        )}
      </div>

      {/* Panel de búsqueda */}
      <div className="bg-white shadow rounded-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-medium text-gray-900">Buscar Genes</h2>
          <button
            onClick={handleRefresh}
            disabled={isLoading}
            className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50 disabled:opacity-50"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span>Actualizar</span>
          </button>
        </div>
        
        <div className="space-y-4">
          <div className="flex space-x-4">
            <div className="flex-1">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Buscar por cromosoma, posición, ID de gen, etc..."
                className="w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500"
                disabled={isLoading || !selectedFileName}
                onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
              />
            </div>
            <button
              onClick={() => handleSearch()}
              disabled={isLoading || !selectedFileName}
              className="flex items-center space-x-2 px-6 py-2 bg-blue-600 text-white rounded-md hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isLoading ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Search className="w-4 h-4" />
              )}
              <span>{isLoading ? 'Buscando...' : 'Buscar'}</span>
            </button>
          </div>
          
          {!selectedFileName && (
            <div className="flex items-center space-x-2 text-amber-700 bg-amber-50 p-3 rounded-md">
              <AlertTriangle className="w-5 h-5" />
              <span className="text-sm">Selecciona un archivo para comenzar la búsqueda</span>
            </div>
          )}
        </div>
      </div>

      {/* Errores */}
      {error && (
        <div className="bg-red-50 border border-red-200 rounded-md p-4">
          <div className="flex items-center space-x-2">
            <AlertTriangle className="w-5 h-5 text-red-500" />
            <span className="text-sm text-red-700">{error}</span>
          </div>
        </div>
      )}

      {/* Resultados */}
      {hasSearched && (
        <div className="bg-white shadow rounded-lg overflow-hidden">
          <div className="px-6 py-4 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-medium text-gray-900">
                Resultados de la Búsqueda
              </h2>
              {results.length > 0 && (
                <button className="flex items-center space-x-2 px-3 py-2 border border-gray-300 rounded-md hover:bg-gray-50">
                  <Download className="w-4 h-4" />
                  <span>Exportar</span>
                </button>
              )}
            </div>
          </div>
          
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="w-8 h-8 animate-spin text-blue-600" />
              <span className="ml-2 text-gray-600">Buscando genes...</span>
            </div>
          ) : results.length > 0 ? (
            <>
              <GeneTable results={results} />
              {renderPagination()}
            </>
          ) : (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500">
                {searchQuery 
                  ? `No se encontraron genes que coincidan con "${searchQuery}"`
                  : 'Realiza una búsqueda para ver los resultados'
                }
              </p>
            </div>
          )}
        </div>
      )}
    </div>
  );
}