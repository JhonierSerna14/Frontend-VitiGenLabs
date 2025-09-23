import { ChevronUp, ChevronDown, Info, Eye, EyeOff } from 'lucide-react';
import { useState, Fragment } from 'react';
import { GeneResult } from '../types';

interface EnhancedGeneTableProps {
  genes: GeneResult[];
  sortBy: string;
  sortOrder: 'asc' | 'desc';
  onSort: (column: string) => void;
}

export function EnhancedGeneTable({ genes, sortBy, sortOrder, onSort }: EnhancedGeneTableProps) {
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [expandedRows, setExpandedRows] = useState<Set<number>>(new Set());

  // Obtener columnas dinámicas (muestras de genotipos)
  const getDynamicColumns = () => {
    const outputColumns = new Set<string>();
    genes.forEach(gene => {
      Object.keys(gene).forEach(key => {
        if (!['chrom', 'pos', 'id', 'ref', 'alt', 'qual', 'filter', 'info', 'format'].includes(key)) {
          outputColumns.add(key);
        }
      });
    });
    return Array.from(outputColumns).sort();
  };

  const dynamicColumns = getDynamicColumns();

  const toggleRowExpanded = (index: number) => {
    const newExpanded = new Set(expandedRows);
    if (newExpanded.has(index)) {
      newExpanded.delete(index);
    } else {
      newExpanded.add(index);
    }
    setExpandedRows(newExpanded);
  };

  const SortableHeader = ({ column, children, description }: { 
    column: string; 
    children: React.ReactNode;
    description?: string;
  }) => (
    <th 
      className="px-4 py-3 text-left text-xs font-medium text-gray-700 uppercase tracking-wider cursor-pointer hover:bg-blue-50 transition-colors duration-150 border-r border-gray-200"
      onClick={() => onSort(column)}
      title={description}
    >
      <div className="flex items-center space-x-1">
        <span className="font-semibold">{children}</span>
        {sortBy === column && (
          <span className="text-blue-600">
            {sortOrder === 'asc' ? 
              <ChevronUp className="w-4 h-4" /> : 
              <ChevronDown className="w-4 h-4" />
            }
          </span>
        )}
      </div>
    </th>
  );

  const formatValue = (value: any, key: string) => {
    if (value === null || value === undefined || value === '') return '-';
    
    // Para posiciones, agregar separadores de miles
    if (key === 'pos' && typeof value === 'number') {
      return value.toLocaleString();
    }
    
    // Para calidad, redondear a 2 decimales
    if (key === 'qual' && typeof value === 'number') {
      return value.toFixed(2);
    }
    
    return String(value);
  };

  if (genes.length === 0) {
    return (
      <div className="text-center py-12 text-gray-500 bg-gray-50 rounded-lg">
        <Info className="w-12 h-12 mx-auto mb-4 text-gray-400" />
        <p className="text-lg font-medium">No hay datos disponibles</p>
        <p className="text-sm mt-1">Realiza una búsqueda para ver los resultados genéticos</p>
      </div>
    );
  }

  return (
    <div className="bg-white shadow-lg rounded-lg overflow-hidden border border-gray-200">
      {/* Header con controles */}
      <div className="px-6 py-4 border-b border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-2">
            <h3 className="text-lg font-semibold text-gray-900">Resultados Genéticos</h3>
            <span className="bg-blue-100 text-blue-800 text-sm font-medium px-2.5 py-0.5 rounded-full">
              {genes.length} variant{genes.length !== 1 ? 'es' : 'e'}
            </span>
          </div>
          <button
            onClick={() => setShowAdvanced(!showAdvanced)}
            className="flex items-center space-x-2 px-3 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-md hover:bg-gray-50 transition-colors duration-150"
          >
            {showAdvanced ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            <span>{showAdvanced ? 'Vista simple' : 'Vista avanzada'}</span>
          </button>
        </div>
        {showAdvanced && (
          <p className="mt-2 text-sm text-gray-600">
            Vista avanzada activada - Mostrando todas las columnas disponibles
          </p>
        )}
      </div>

      {/* Tabla */}
      <div className="overflow-x-auto">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-gradient-to-r from-blue-50 to-indigo-50">
            <tr>
              {/* Columnas principales siempre visibles */}
              <SortableHeader column="chrom" description="Cromosoma donde se encuentra la variante">
                Cromosoma
              </SortableHeader>
              <SortableHeader column="pos" description="Posición en el cromosoma">
                Posición
              </SortableHeader>
              <SortableHeader column="ref" description="Alelo de referencia">
                Referencia
              </SortableHeader>
              <SortableHeader column="alt" description="Alelo alternativo">
                Alternativo
              </SortableHeader>

              {/* Columnas secundarias (solo en vista avanzada) */}
              {showAdvanced && (
                <>
                  <SortableHeader column="id" description="Identificador de la variante">
                    ID
                  </SortableHeader>
                  <SortableHeader column="qual" description="Calidad de la variante">
                    Calidad
                  </SortableHeader>
                  <SortableHeader column="filter" description="Filtros aplicados">
                    Filtro
                  </SortableHeader>
                </>
              )}

              {/* Columnas dinámicas (muestras de genotipos) */}
              {dynamicColumns.slice(0, showAdvanced ? dynamicColumns.length : 3).map(column => (
                <SortableHeader key={column} column={column} description={`Genotipo para la muestra ${column}`}>
                  {column.replace(/_/g, ' ').charAt(0).toUpperCase() + column.slice(1).replace(/_/g, ' ')}
                </SortableHeader>
              ))}

              {!showAdvanced && dynamicColumns.length > 3 && (
                <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider border-r border-gray-200">
                  <span className="text-gray-400">+{dynamicColumns.length - 3} más</span>
                </th>
              )}

              {/* Columna de acciones */}
              <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                Detalles
              </th>
            </tr>
          </thead>
          <tbody className="bg-white divide-y divide-gray-200">
            {genes.map((gene, index) => (
              <Fragment key={`gene-${index}-${gene.chrom}-${gene.pos}`}>
                <tr className="hover:bg-blue-50 transition-colors duration-150">
                  {/* Columnas principales */}
                  <td className="px-4 py-3 whitespace-nowrap text-sm font-medium text-gray-900 border-r border-gray-100">
                    <span className="bg-gray-100 px-2 py-1 rounded text-xs font-mono">
                      {gene.chrom}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-100 font-mono">
                    {formatValue(gene.pos, 'pos')}
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-100">
                    <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs font-mono">
                      {gene.ref}
                    </span>
                  </td>
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-100">
                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs font-mono">
                      {gene.alt}
                    </span>
                  </td>

                  {/* Columnas secundarias */}
                  {showAdvanced && (
                    <>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 border-r border-gray-100">
                        {gene.id || '-'}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 border-r border-gray-100">
                        {formatValue(gene.qual, 'qual')}
                      </td>
                      <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-600 border-r border-gray-100">
                        <span className={`px-2 py-1 rounded text-xs ${
                          gene.filter === 'PASS' 
                            ? 'bg-green-100 text-green-800' 
                            : 'bg-yellow-100 text-yellow-800'
                        }`}>
                          {gene.filter || '-'}
                        </span>
                      </td>
                    </>
                  )}

                  {/* Columnas dinámicas */}
                  {dynamicColumns.slice(0, showAdvanced ? dynamicColumns.length : 3).map(column => (
                    <td key={column} className="px-4 py-3 whitespace-nowrap text-sm text-gray-900 border-r border-gray-100">
                      <span className="font-mono text-xs bg-gray-50 px-2 py-1 rounded">
                        {(gene as any)[column] || '-'}
                      </span>
                    </td>
                  ))}

                  {!showAdvanced && dynamicColumns.length > 3 && (
                    <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-400 border-r border-gray-100">
                      ...
                    </td>
                  )}

                  {/* Columna de acciones */}
                  <td className="px-4 py-3 whitespace-nowrap text-sm text-gray-900">
                    <button
                      onClick={() => toggleRowExpanded(index)}
                      className="text-blue-600 hover:text-blue-800 font-medium transition-colors duration-150"
                    >
                      {expandedRows.has(index) ? 'Ocultar' : 'Ver más'}
                    </button>
                  </td>
                </tr>

                {/* Fila expandida con información adicional */}
                {expandedRows.has(index) && (
                  <tr className="bg-blue-50">
                    <td colSpan={100} className="px-6 py-4">
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">Información Técnica</h4>
                          <div className="space-y-1 text-sm">
                            <div><strong>Info:</strong> <span className="font-mono text-xs bg-gray-100 px-1 rounded">{gene.info || '-'}</span></div>
                            <div><strong>Format:</strong> <span className="font-mono text-xs bg-gray-100 px-1 rounded">{gene.format || '-'}</span></div>
                          </div>
                        </div>
                        <div>
                          <h4 className="font-semibold text-gray-900 mb-2">Genotipos Completos</h4>
                          <div className="grid grid-cols-2 gap-2 text-sm">
                            {dynamicColumns.map(column => (
                              <div key={column} className="flex justify-between">
                                <span className="text-gray-600">{column}:</span>
                                <span className="font-mono text-xs bg-gray-100 px-1 rounded">
                                  {(gene as any)[column] || '-'}
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      </div>
                    </td>
                  </tr>
                )}
              </Fragment>
            ))}
          </tbody>
        </table>
      </div>

      {/* Footer con información adicional */}
      <div className="px-6 py-3 border-t border-gray-200 bg-gray-50">
        <div className="flex items-center justify-between text-sm text-gray-600">
          <span>
            Mostrando {showAdvanced ? 'vista completa' : 'vista simplificada'} de {genes.length} variantes genéticas
          </span>
          <div className="flex items-center space-x-4">
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-green-100 rounded"></div>
              <span>Referencia</span>
            </div>
            <div className="flex items-center space-x-1">
              <div className="w-3 h-3 bg-blue-100 rounded"></div>
              <span>Alternativo</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}