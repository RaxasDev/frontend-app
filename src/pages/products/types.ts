import type { SearchSelectItem } from '@/types';
import type { ProductFormData, ProductFiscalConfigFormData } from '@/schemas';

export interface ProductEditViewFormData extends ProductFormData {
  fiscalConfig: ProductFiscalConfigFormData;
}

export interface ProductFormInitialOptions {
  ncm?: SearchSelectItem;
  cest?: SearchSelectItem;
  unit?: SearchSelectItem;
  merchandiseOrigin?: SearchSelectItem;
  internalSaleCfop?: SearchSelectItem;
  interstateSaleCfop?: SearchSelectItem;
  icmsCst?: SearchSelectItem;
  icmsCsosn?: SearchSelectItem;
  ipiCst?: SearchSelectItem;
  pisCst?: SearchSelectItem;
  cofinsCst?: SearchSelectItem;
}
