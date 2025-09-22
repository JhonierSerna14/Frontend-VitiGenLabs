import { useState, useMemo } from 'react';
import { GeneResult } from '../types';
import { TableHeader } from './TableHeader';

interface GeneTableProps {
  results: GeneResult[];
}

type SortDirection = 'asc' | 'desc' | null;

export function GeneTable({ results }: GeneTableProps) {
  const [sortKey, setSortKey] = useState<string | null>(null);
  const [sortDirection, setSortDirection] = useState<SortDirection>(null);

  // Obtener las claves adicionales dinámicamente (excluyendo las principales)
  const additionalKeys = useMemo(() => {
    if (!results || results.length === 0) return [];
    
    const baseKeys = new Set(['chrom', 'pos', 'id', 'ref', 'alt']);
    const firstResult = results[0];
    
    return Object.keys(firstResult)
      .filter(key => !baseKeys.has(key))
      .sort();
  }, [results]);

  const handleSort = (key: string) => {
    if (sortKey === key) {
      setSortDirection(prev => prev === 'asc' ? 'desc' : prev === 'desc' ? null : 'asc');
      if (sortDirection === 'desc') {
        setSortKey(null);
      }
    } else {
      setSortKey(key);
      setSortDirection('asc');
    }
  };

  const sortedResults = useMemo(() => {
    if (!sortKey || !sortDirection) return results;

    return [...results].sort((a, b) => {
      const aValue = a[sortKey as keyof GeneResult];
      const bValue = b[sortKey as keyof GeneResult];

      // Handle numeric values
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortDirection === 'asc' ? aValue - bValue : bValue - aValue;
      }

      // Handle string values
      const aString = String(aValue || '').toLowerCase();
      const bString = String(bValue || '').toLowerCase();
      
      return sortDirection === 'asc' 
        ? aString.localeCompare(bString)
        : bString.localeCompare(aString);
    });
  }, [results, sortKey, sortDirection]);

  if (!results || results.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        No hay resultados para mostrar
      </div>
    );
  }

  return (
    <div className="overflow-x-auto">
      <table className="min-w-full bg-white">
        <thead className="bg-gray-50">
          <tr>
            <TableHeader
              label="Cromosoma"
              sortKey="chrom"
              currentSort={sortKey}
              sortDirection={sortDirection}
              onSort={handleSort}
            />
            <TableHeader
              label="Posición"
              sortKey="pos"
              currentSort={sortKey}
              sortDirection={sortDirection}
              onSort={handleSort}
            />
            <TableHeader
              label="ID"
              sortKey="id"
              currentSort={sortKey}
              sortDirection={sortDirection}
              onSort={handleSort}
            />
            <TableHeader
              label="Referencia"
              sortKey="ref"
              currentSort={sortKey}
              sortDirection={sortDirection}
              onSort={handleSort}
            />
            <TableHeader
              label="Alternativo"
              sortKey="alt"
              currentSort={sortKey}
              sortDirection={sortDirection}
              onSort={handleSort}
            />
            {additionalKeys.map((key) => (
              <TableHeader
                key={key}
                label={key.charAt(0).toUpperCase() + key.slice(1)}
                sortKey={key}
                currentSort={sortKey}
                sortDirection={sortDirection}
                onSort={handleSort}
              />
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {sortedResults.map((gene, index) => (
            <tr key={index} className="hover:bg-gray-50">
              <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                {gene.chrom}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {gene.pos?.toLocaleString()}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                {gene.id || '-'}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                {gene.ref}
              </td>
              <td className="px-6 py-4 whitespace-nowrap text-sm font-mono text-gray-900">
                {gene.alt}
              </td>
              {additionalKeys.map((key) => (
                <td key={key} className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                  {String(gene[key] || '-')}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}