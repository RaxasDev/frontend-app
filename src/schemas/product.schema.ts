import { z } from 'zod';
import { ProductTypeEnum } from '@/types/product/enums';

const optionalCfopSchema = z.string().optional().or(z.literal('')).refine(
  (value) => !value || (/^\d{4}$/.test(value) && Number(value) >= 1000 && Number(value) <= 9999),
  'CFOP deve estar entre 1000 e 9999'
);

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

/**
 * Schema de validação para configuração fiscal do produto.
 */
export const productFiscalConfigSchema = z.object({
  internalSaleCfop: optionalCfopSchema,
  interstateSaleCfop: optionalCfopSchema,
  icmsCst: z.string().optional().or(z.literal('')),
  icmsCsosn: z.string().optional().or(z.literal('')),
  icmsRate: z.string().optional().or(z.literal('')),
  icmsBaseReduction: z.string().optional().or(z.literal('')),
  icmsStRate: z.string().optional().or(z.literal('')),
  icmsStMva: z.string().optional().or(z.literal('')),
  ipiCst: z.string().optional().or(z.literal('')),
  ipiRate: z.string().optional().or(z.literal('')),
  ipiFrameworkCode: z.string().optional().or(z.literal('')),
  pisCst: z.string().optional().or(z.literal('')),
  pisRate: z.string().optional().or(z.literal('')),
  cofinsCst: z.string().optional().or(z.literal('')),
  cofinsRate: z.string().optional().or(z.literal('')),
  isTaxExempt: z.boolean().default(false),
});

/**
 * Tipo inferido do schema de config fiscal.
 */
export type ProductFiscalConfigFormData = z.infer<typeof productFiscalConfigSchema>;
