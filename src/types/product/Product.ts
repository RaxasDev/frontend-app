import type { ProductTypeEnum } from './enums';

/**
 * DTO de produto para listagens.
 */
export interface Product {
  id: string;
  code: string;
  description: string;
  ncmCode: string;
  unitOfMeasure: string;
  salePrice: number | null;
  productType: ProductTypeEnum;
  hasFiscalConfig: boolean;
  customerId: string | null;
  customerName: string | null;
  status: number;
  created: string;
}

/**
 * DTO detalhado de produto (inclui config fiscal).
 */
export interface ProductDetail extends Product {
  shortDescription: string | null;
  cestCode: string | null;
  merchandiseOrigin: number;
  unitOfMeasureId: string;
  merchandiseOriginId: string;
  costPrice: number | null;
  barcode: string | null;
  fiscalConfig: ProductFiscalConfig | null;
}

/**
 * Configuração fiscal do produto.
 */
export interface ProductFiscalConfig {
  internalSaleCfop: number | null;
  interstateSaleCfop: number | null;
  icmsCst: string | null;
  icmsCsosn: string | null;
  icmsRate: number | null;
  icmsBaseReduction: number | null;
  icmsStRate: number | null;
  icmsStMva: number | null;
  ipiCst: string | null;
  ipiRate: number | null;
  ipiFrameworkCode: string | null;
  pisCst: string | null;
  pisRate: number | null;
  cofinsCst: string | null;
  cofinsRate: number | null;
  isTaxExempt: boolean;
}

/**
 * Parâmetros de busca para listagem de produtos.
 */
export interface GetProductsParams {
  pageNumber?: number;
  pageSize?: number;
  /** Campo de ordenacao (ex: name, code, created) */
  orderBy?: string;
  /** Se a ordenacao e descendente */
  orderDescending?: boolean;
  search?: string;
  productType?: ProductTypeEnum;
}

/**
 * Request para criação de produto.
 */
export interface CreateProductRequest {
  code: string;
  description: string;
  shortDescription?: string;
  ncmCode: string;
  cestCode?: string;
  unitOfMeasureId: string;
  merchandiseOriginId: string;
  productType: ProductTypeEnum;
  salePrice?: number;
  costPrice?: number;
  barcode?: string;
  fiscalConfig?: UpdateProductFiscalConfigRequest;
}

/**
 * Item de produto para dropdown/select na emissão de NF-e.
 */
export interface ProductSearchSelectItem {
  id: string;
  code: string;
  description: string;
  unitOfMeasure: string;
  salePrice: number | null;
  ncmCode: string | null;
  cestCode: string | null;
  merchandiseOriginCode: string;
}

/**
 * Request para atualização de produto.
 */
export interface UpdateProductRequest {
  description: string;
  shortDescription?: string;
  ncmCode: string;
  cestCode?: string;
  unitOfMeasureId: string;
  merchandiseOriginId: string;
  productType: ProductTypeEnum;
  salePrice?: number;
  costPrice?: number;
  barcode?: string;
  fiscalConfig?: UpdateProductFiscalConfigRequest;
}

/**
 * Request para atualização da configuração fiscal do produto.
 */
export interface UpdateProductFiscalConfigRequest {
  internalSaleCfop?: number;
  interstateSaleCfop?: number;
  icmsCst?: string;
  icmsCsosn?: string;
  icmsRate?: number;
  icmsBaseReduction?: number;
  icmsStRate?: number;
  icmsStMva?: number;
  ipiCst?: string;
  ipiRate?: number;
  ipiFrameworkCode?: string;
  pisCst?: string;
  pisRate?: number;
  cofinsCst?: string;
  cofinsRate?: number;
  isTaxExempt?: boolean;
}
