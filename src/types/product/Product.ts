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
  active: boolean;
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
  taxableUnitOfMeasure: string | null;
  merchandiseOrigin: number;
  costPrice: number | null;
  barcode: string | null;
  taxableBarcode: string | null;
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
  search?: string;
  productType?: ProductTypeEnum;
  active?: boolean;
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
  unitOfMeasure: string;
  taxableUnitOfMeasure?: string;
  merchandiseOrigin: number;
  productType: ProductTypeEnum;
  salePrice?: number;
  costPrice?: number;
  barcode?: string;
  taxableBarcode?: string;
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
  merchandiseOrigin: number;
}

/**
 * Request para atualização de produto.
 */
export interface UpdateProductRequest {
  description: string;
  shortDescription?: string;
  ncmCode: string;
  cestCode?: string;
  unitOfMeasure: string;
  taxableUnitOfMeasure?: string;
  merchandiseOrigin: number;
  productType: ProductTypeEnum;
  salePrice?: number;
  costPrice?: number;
  barcode?: string;
  taxableBarcode?: string;
}
