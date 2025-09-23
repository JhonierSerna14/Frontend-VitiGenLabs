/**
 * VitiGenLabs Type Definitions
 * 
 * This file contains all the TypeScript interfaces and types
 * used throughout the VitiGenLabs application.
 */

/**
 * User credentials for authentication
 */
export interface UserCredentials {
  username: string;
  password: string;
}

/**
 * Genetic variant result from VCF file analysis
 * Represents a single genetic variant with its genomic coordinates and metadata
 */
export interface GeneResult {
  /** Chromosome identifier (e.g., "1", "2", "X", "Y") */
  chrom: string;
  
  /** Genomic position (1-based coordinate) */
  pos: number;
  
  /** Variant identifier (dbSNP ID or custom ID) */
  id: string;
  
  /** Reference allele sequence */
  ref: string;
  
  /** Alternative allele sequence */
  alt: string;
  
  /** Additional VCF fields as key-value pairs */
  [key: string]: any;
}

/**
 * Response structure for gene search operations
 * Contains paginated results and metadata
 */
export interface GeneSearchResponse {
  /** Array of genetic variants matching the search criteria */
  genes: GeneResult[];
  
  /** Total number of results across all pages */
  total: number;
  
  /** Current page number (1-based) */
  page: number;
  
  /** Number of results per page */
  per_page: number;
  
  /** Total number of pages available */
  total_pages: number;
}

/**
 * Uploaded file information
 */
export interface UploadedFile {
  /** Original filename */
  name: string;
  
  /** Server storage path */
  path: string;
  
  /** File size in bytes (optional) */
  size?: number;
  
  /** Upload timestamp (optional) */
  uploadedAt?: string;
}