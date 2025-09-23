import axios, { AxiosInstance, AxiosResponse } from 'axios';

/**
 * Base URL for the VitiGenLabs API
 */
const API_BASE_URL = 'http://127.0.0.1:8000/api/v1';

/**
 * Response interface for user authentication
 */
export interface LoginResponse {
  access_token: string;
  token_type: string;
}

/**
 * User information response interface
 */
export interface UserResponse {
  id: string;
  email: string;
  created_at: string;
}

/**
 * Gene result structure from VCF files
 */
export interface GeneResult {
  chrom: string;
  pos: number;
  id: string;
  ref: string;
  alt: string;
  [key: string]: any;
}

/**
 * Response interface for gene search operations
 */
export interface GeneSearchResponse {
  genes: GeneResult[];
  total: number;
  page: number;
  per_page: number;
  total_pages: number;
}

/**
 * Response interface for file upload operations
 */
export interface UploadResponse {
  message: string;
  file_id: string;
  total_genes: number;
  file_size: number;
  filename: string;
}

/**
 * File information interface
 */
export interface FileInfo {
  collection_name: string;
  original_filename: string;
  upload_date: string;
  file_size: number;
  total_genes: number;
  user_email: string;
}

/**
 * Centralized API service for VitiGenLabs application
 * Handles authentication, file operations, and gene search
 */
class ApiService {
  private axios: AxiosInstance;
  private token: string | null = null;

  constructor() {
    this.axios = axios.create({
      baseURL: API_BASE_URL,
      timeout: 0, // Sin timeout para archivos grandes
      maxContentLength: 4294967296, // 4GB en bytes
      maxBodyLength: 4294967296, // 4GB en bytes
      headers: {
        'Content-Type': 'application/json',
      },
    });

    // Interceptor para agregar token automáticamente
    this.axios.interceptors.request.use(
      (config) => {
        if (this.token) {
          config.headers.Authorization = `Bearer ${this.token}`;
        }
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Interceptor para manejar respuestas y errores
    this.axios.interceptors.response.use(
      (response) => response,
      (error) => {
        if (error.response?.status === 401) {
          // Token expirado o inválido
          this.clearToken();
          window.location.href = '/login';
        }
        return Promise.reject(error);
      }
    );

    // Load token from localStorage on initialization
    this.loadToken();
  }

  /**
   * Load authentication token from localStorage
   * @private
   */
  private loadToken(): void {
    const token = localStorage.getItem('token');
    if (token) {
      this.token = token;
    }
  }

  /**
   * Set authentication token and persist to localStorage
   * @param token - JWT authentication token
   */
  public setToken(token: string): void {
    this.token = token;
    localStorage.setItem('token', token);
  }

  /**
   * Clear authentication token from memory and localStorage
   */
  public clearToken(): void {
    this.token = null;
    localStorage.removeItem('token');
  }

  /**
   * Get current authentication token
   * @returns Current JWT token or null if not authenticated
   */
  public getToken(): string | null {
    return this.token;
  }

  /**
   * Authenticate user with username and password
   * @param username - User's username or email
   * @param password - User's password
   * @returns Authentication response with access token
   */
  async login(username: string, password: string): Promise<LoginResponse> {
    const formData = new FormData();
    formData.append('username', username);
    formData.append('password', password);

    const response: AxiosResponse<LoginResponse> = await this.axios.post(
      '/users/login',
      formData,
      {
        headers: {
          'Content-Type': 'application/x-www-form-urlencoded',
        },
      }
    );
    return response.data;
  }

  /**
   * Register a new user account
   * @param username - Desired username for the new account
   * @param password - Password for the new account
   * @returns User information for the newly created account
   */
  async register(username: string, password: string): Promise<UserResponse> {
    const response: AxiosResponse<UserResponse> = await this.axios.post('/users/register', {
      username,
      password,
    });
    return response.data;
  }

  async verifySecurityKey(email: string, securityKey: string): Promise<{ message: string; valid: boolean }> {
    const response = await this.axios.post('/users/verify-security-key', {
      email,
      security_key: securityKey,
    });
    return response.data;
  }

  async requestSecurityKey(email: string): Promise<{ message: string }> {
    const response = await this.axios.post('/users/request-security-key', {
      email,
    });
    return response.data;
  }

  async getCurrentUser(): Promise<UserResponse> {
    const response: AxiosResponse<UserResponse> = await this.axios.get('/users/me');
    return response.data;
  }

  /**
   * Upload a VCF file with support for large files (up to 4GB)
   * @param file - The VCF file to upload
   * @param onProgress - Optional callback for upload progress tracking
   * @returns Promise with upload response containing file information
   */
  async uploadFile(file: File, onProgress?: (progress: number) => void): Promise<UploadResponse> {
    // Validate file size (4GB limit)
    const maxSize = 4 * 1024 * 1024 * 1024; // 4GB in bytes
    if (file.size > maxSize) {
      throw new Error('El archivo excede el límite máximo de 4GB');
    }

    const formData = new FormData();
    formData.append('file', file);

    const response: AxiosResponse<UploadResponse> = await this.axios.post('/upload/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      timeout: 0, // Sin timeout para archivos grandes
      maxContentLength: maxSize,
      maxBodyLength: maxSize,
      onUploadProgress: (progressEvent) => {
        if (progressEvent.total && onProgress) {
          const progress = Math.round((progressEvent.loaded * 100) / progressEvent.total);
          onProgress(progress);
        }
      },
    });
    return response.data;
  }

  async getUploadedFiles(): Promise<FileInfo[]> {
    const response: AxiosResponse<FileInfo[]> = await this.axios.get('/upload/uploaded-files');
    return response.data;
  }

  async deleteFile(collectionName: string): Promise<{ message: string; deleted_collection: string }> {
    const response = await this.axios.delete(`/upload/delete-file/${collectionName}`);
    return response.data;
  }

  async deleteMultipleFiles(collectionNames: string[]): Promise<{ 
    message: string; 
    deleted_files: string[]; 
    failed_files: Array<{ collection_name: string; error: string }> 
  }> {
    const response = await this.axios.delete('/upload/delete-files', {
      data: collectionNames
    });
    return response.data;
  }

  // Métodos para búsqueda de genes
  async searchGenes(
    search?: string,
    page: number = 1,
    perPage: number = 25,
    collectionName?: string,
    sortBy?: string,
    sortOrder: string = 'asc'
  ): Promise<GeneSearchResponse> {
    const params = new URLSearchParams();
    if (search) params.append('search', search);
    params.append('page', page.toString());
    params.append('per_page', perPage.toString());
    if (collectionName) params.append('collection_name', collectionName);
    if (sortBy) params.append('sort_by', sortBy);
    params.append('sort_order', sortOrder);

    const response: AxiosResponse<GeneSearchResponse> = await this.axios.get(`/search/?${params.toString()}`);
    return response.data;
  }

  async getAllGenes(
    collectionName: string,
    page: number = 1,
    perPage: number = 25,
    sortBy?: string,
    sortOrder: string = 'asc'
  ): Promise<GeneSearchResponse> {
    const params = new URLSearchParams();
    params.append('page', page.toString());
    params.append('per_page', perPage.toString());
    if (sortBy) params.append('sort_by', sortBy);
    params.append('sort_order', sortOrder);

    const response: AxiosResponse<GeneSearchResponse> = await this.axios.get(`/search/all-data/${collectionName}?${params.toString()}`);
    return response.data;
  }

  // Método para verificar la salud del backend
  async healthCheck(): Promise<{ status: string; service: string }> {
    const response = await this.axios.get('/health', {
      baseURL: 'http://127.0.0.1:8000', // URL base sin /api/v1
    });
    return response.data;
  }
}

// Exportar instancia singleton
export const apiService = new ApiService();
export default apiService;