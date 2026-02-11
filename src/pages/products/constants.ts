import { ProductTypeEnum, ProductTypeLabels } from '@/types/product/enums';
import type { SelectOption } from '@/components/ui';

/**
 * Opções de tipo de produto para select.
 */
export const PRODUCT_TYPE_OPTIONS: SelectOption[] = [
  { value: String(ProductTypeEnum.ResaleMerchandise), label: ProductTypeLabels[ProductTypeEnum.ResaleMerchandise] },
  { value: String(ProductTypeEnum.RawMaterial), label: ProductTypeLabels[ProductTypeEnum.RawMaterial] },
  { value: String(ProductTypeEnum.Packaging), label: ProductTypeLabels[ProductTypeEnum.Packaging] },
  { value: String(ProductTypeEnum.WorkInProgress), label: ProductTypeLabels[ProductTypeEnum.WorkInProgress] },
  { value: String(ProductTypeEnum.FinishedGoods), label: ProductTypeLabels[ProductTypeEnum.FinishedGoods] },
  { value: String(ProductTypeEnum.Byproduct), label: ProductTypeLabels[ProductTypeEnum.Byproduct] },
  { value: String(ProductTypeEnum.IntermediateProduct), label: ProductTypeLabels[ProductTypeEnum.IntermediateProduct] },
  { value: String(ProductTypeEnum.ConsumableMaterial), label: ProductTypeLabels[ProductTypeEnum.ConsumableMaterial] },
  { value: String(ProductTypeEnum.FixedAsset), label: ProductTypeLabels[ProductTypeEnum.FixedAsset] },
  { value: String(ProductTypeEnum.Service), label: ProductTypeLabels[ProductTypeEnum.Service] },
  { value: String(ProductTypeEnum.OtherInputs), label: ProductTypeLabels[ProductTypeEnum.OtherInputs] },
  { value: String(ProductTypeEnum.Other), label: ProductTypeLabels[ProductTypeEnum.Other] },
];

/**
 * Opções de origem de mercadoria (0-8).
 */
export const MERCHANDISE_ORIGIN_OPTIONS: SelectOption[] = [
  { value: '0', label: '0 - Nacional' },
  { value: '1', label: '1 - Estrangeira (importação direta)' },
  { value: '2', label: '2 - Estrangeira (mercado interno)' },
  { value: '3', label: '3 - Nacional (conteúdo importado > 40%)' },
  { value: '4', label: '4 - Nacional (processos básicos)' },
  { value: '5', label: '5 - Nacional (conteúdo importado ≤ 40%)' },
  { value: '6', label: '6 - Estrangeira (importação direta, sem similar)' },
  { value: '7', label: '7 - Estrangeira (mercado interno, sem similar)' },
  { value: '8', label: '8 - Nacional (conteúdo importado > 70%)' },
];

/**
 * Config de status de produto (ativo/inativo).
 */
export const productActiveConfig = {
  true: { label: 'Ativo', variant: 'success' as const },
  false: { label: 'Inativo', variant: 'danger' as const },
};
