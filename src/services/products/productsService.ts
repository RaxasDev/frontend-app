import { apiClient } from '@/services/api';
import type { PagedResult } from '@/types/api';
import type {
  Product,
  ProductDetail,
  GetProductsParams,
  CreateProductRequest,
  UpdateProductRequest,
} from '@/types/product';
import type { ProductSearchSelectItem } from '@/types/product/Product';

/**
 * Endpoints da API de produtos.
 */
const PRODUCTS_ENDPOINTS = {
  BASE: '/Products',
} as const;

/**
 * Serviço de produtos para o Portal do Cliente.
 */
export const productsService = {
  /**
   * Lista produtos com paginação e filtros.
   * @param params - Parâmetros de busca e paginação
   * @returns Resultado paginado com produtos
   */
  async getProducts(params?: GetProductsParams): Promise<PagedResult<Product>> {
    const response = await apiClient.get<PagedResult<Product>>(PRODUCTS_ENDPOINTS.BASE, {
      params: {
        pageNumber: params?.pageNumber ?? 1,
        pageSize: params?.pageSize ?? 10,
        orderBy: params?.orderBy || undefined,
        orderDescending: params?.orderDescending,
        search: params?.search || undefined,
        productType: params?.productType,
      },
    });
    return response.data;
  },

  /**
   * Obtém detalhes de um produto por ID.
   * @param id - ID do produto
   * @returns Dados completos do produto
   */
  async getProductById(id: string): Promise<ProductDetail> {
    const response = await apiClient.get<ProductDetail>(`${PRODUCTS_ENDPOINTS.BASE}/${id}`);
    return response.data;
  },

  /**
   * Cria um novo produto.
   * @param data - Dados para criação do produto
   * @returns ID do produto criado
   */
  async createProduct(data: CreateProductRequest): Promise<{ id: string }> {
    const response = await apiClient.post<{ id: string }>(PRODUCTS_ENDPOINTS.BASE, data);
    return response.data;
  },

  /**
   * Atualiza um produto existente.
   * @param id - ID do produto
   * @param data - Dados para atualização
   */
  async updateProduct(id: string, data: UpdateProductRequest): Promise<void> {
    await apiClient.put(`${PRODUCTS_ENDPOINTS.BASE}/${id}`, data);
  },

  /**
   * Busca produtos para dropdown/select.
   * @param params - Parâmetros de busca
   * @returns Lista de itens para select
   */
  async searchSelect(params?: { search?: string; pageSize?: number; pageNumber?: number }): Promise<ProductSearchSelectItem[]> {
    const response = await apiClient.get<ProductSearchSelectItem[]>(`${PRODUCTS_ENDPOINTS.BASE}/search-select`, {
      params: {
        search: params?.search || undefined,
        pageSize: params?.pageSize ?? 20,
        pageNumber: params?.pageNumber ?? 1,
      },
    });
    return response.data;
  },

  /**
   * Exclui um produto (soft delete).
   * @param id - ID do produto a ser excluído
   */
  async deleteProduct(id: string): Promise<void> {
    await apiClient.delete(`${PRODUCTS_ENDPOINTS.BASE}/${id}`);
  },
};
