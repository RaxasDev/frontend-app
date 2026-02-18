import { z } from 'zod';
import { ProductTypeEnum } from '@/types/product/enums';

/**
 * Schema de validação para criação/edição de produto.
 */
export const productSchema = z.object({
  code: z.string().min(1, 'Código é obrigatório').max(60, 'Máximo 60 caracteres'),
  description: z.string().min(1, 'Descrição é obrigatória').max(500, 'Máximo 500 caracteres'),
  shortDescription: z.string().max(120, 'Máximo 120 caracteres').optional().or(z.literal('')),
  ncmCode: z.string().regex(/^\d{8}$/, 'NCM deve ter exatamente 8 dígitos'),
  cestCode: z.string().optional().or(z.literal('')),
  unitOfMeasureId: z.string().min(1, 'Unidade é obrigatória'),
  merchandiseOriginId: z.string().min(1, 'Origem é obrigatória'),
  productType: z.coerce.number().refine(
    (val) => Object.values(ProductTypeEnum).includes(val as ProductTypeEnum),
    'Tipo de produto inválido'
  ),
  salePrice: z.string().optional().or(z.literal('')),
  costPrice: z.string().optional().or(z.literal('')),
  barcode: z.string().max(14, 'Máximo 14 caracteres').optional().or(z.literal('')),
});

/**
 * Tipo inferido do schema de produto.
 */
export type ProductFormData = z.infer<typeof productSchema>;
