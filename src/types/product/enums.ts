/**
 * Tipo de produto para fins fiscais (Tabela SEFAZ).
 */
export enum ProductTypeEnum {
  ResaleMerchandise = 0,
  RawMaterial = 1,
  Packaging = 2,
  WorkInProgress = 3,
  FinishedGoods = 4,
  Byproduct = 5,
  IntermediateProduct = 6,
  ConsumableMaterial = 7,
  FixedAsset = 8,
  Service = 9,
  OtherInputs = 10,
  Other = 99,
}

/**
 * Labels em português para tipos de produto.
 */
export const ProductTypeLabels: Record<ProductTypeEnum, string> = {
  [ProductTypeEnum.ResaleMerchandise]: 'Mercadoria para Revenda',
  [ProductTypeEnum.RawMaterial]: 'Matéria-prima',
  [ProductTypeEnum.Packaging]: 'Embalagem',
  [ProductTypeEnum.WorkInProgress]: 'Produto em Processo',
  [ProductTypeEnum.FinishedGoods]: 'Produto Acabado',
  [ProductTypeEnum.Byproduct]: 'Subproduto',
  [ProductTypeEnum.IntermediateProduct]: 'Produto Intermediário',
  [ProductTypeEnum.ConsumableMaterial]: 'Material de Uso e Consumo',
  [ProductTypeEnum.FixedAsset]: 'Ativo Imobilizado',
  [ProductTypeEnum.Service]: 'Serviço',
  [ProductTypeEnum.OtherInputs]: 'Outros Insumos',
  [ProductTypeEnum.Other]: 'Outros',
};
