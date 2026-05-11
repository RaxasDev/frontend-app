import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { AlertTriangle, ArrowLeft, Save } from 'lucide-react';

import { PageContainer } from '@/components/layout';
import { Button, Card, CardContent } from '@/components/ui';
import { ROUTES } from '@/config/routes';
import { productSchema, productFiscalConfigSchema } from '@/schemas';
import { productsService } from '@/services/products';
import { ProductTypeEnum } from '@/types/product/enums';

import ProductAccordionFormSections from './components/ProductAccordionFormSections';
import { useProductSearchOptions } from './hooks/useProductSearchOptions';
import type { ProductEditViewFormData } from './types';

/**
 * Página de criação de produto (Portal do Cliente).
 */
const ProductCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showProductData, setShowProductData] = useState(true);
  const [showFiscalConfig, setShowFiscalConfig] = useState(true);
  const { loadNcmOptions, loadCestOptions, loadCfopOptions, loadUnitOptions, loadMerchandiseOriginOptions, loadIcmsCstOptions, loadIpiCstOptions, loadPisCstOptions, loadCofinsCstOptions, loadCsosnOptions } = useProductSearchOptions();

  const createSchema = useMemo(
    () => productSchema.extend({ fiscalConfig: productFiscalConfigSchema }),
    []
  );

  const { register, handleSubmit, control, formState: { errors } } = useForm<ProductEditViewFormData>({
    resolver: zodResolver(createSchema),
    defaultValues: {
      code: '',
      description: '',
      shortDescription: '',
      ncmCode: '',
      cestCode: '',
      unitOfMeasureId: '',
      merchandiseOriginId: '',
      productType: ProductTypeEnum.ResaleMerchandise,
      salePrice: '',
      costPrice: '',
      barcode: '',
      fiscalConfig: {
        internalSaleCfop: '',
        interstateSaleCfop: '',
        icmsCst: '',
        icmsCsosn: '',
        icmsRate: '',
        icmsBaseReduction: '',
        icmsStRate: '',
        icmsStMva: '',
        ipiCst: '',
        ipiRate: '',
        ipiFrameworkCode: '',
        pisCst: '',
        pisRate: '',
        cofinsCst: '',
        cofinsRate: '',
        isTaxExempt: false,
      },
    },
  });

  const parseOptionalNumber = (value: string | undefined): number | undefined => {
    const normalized = (value ?? '').trim();
    if (!normalized) return undefined;
    const parsed = Number(normalized.replace(',', '.'));
    return Number.isNaN(parsed) ? undefined : parsed;
  };

  const toOptionalText = (value: string | undefined): string | undefined => {
    const normalized = (value ?? '').trim();
    return normalized || undefined;
  };

  /**
   * Submete o formulário.
   */
  const onSubmit = async (data: ProductEditViewFormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
      const fiscalPayload = {
        internalSaleCfop: parseOptionalNumber(data.fiscalConfig.internalSaleCfop),
        interstateSaleCfop: parseOptionalNumber(data.fiscalConfig.interstateSaleCfop),
        icmsCst: toOptionalText(data.fiscalConfig.icmsCst),
        icmsCsosn: toOptionalText(data.fiscalConfig.icmsCsosn),
        icmsRate: parseOptionalNumber(data.fiscalConfig.icmsRate),
        icmsBaseReduction: parseOptionalNumber(data.fiscalConfig.icmsBaseReduction),
        icmsStRate: parseOptionalNumber(data.fiscalConfig.icmsStRate),
        icmsStMva: parseOptionalNumber(data.fiscalConfig.icmsStMva),
        ipiCst: toOptionalText(data.fiscalConfig.ipiCst),
        ipiRate: parseOptionalNumber(data.fiscalConfig.ipiRate),
        ipiFrameworkCode: toOptionalText(data.fiscalConfig.ipiFrameworkCode),
        pisCst: toOptionalText(data.fiscalConfig.pisCst),
        pisRate: parseOptionalNumber(data.fiscalConfig.pisRate),
        cofinsCst: toOptionalText(data.fiscalConfig.cofinsCst),
        cofinsRate: parseOptionalNumber(data.fiscalConfig.cofinsRate),
        isTaxExempt: data.fiscalConfig.isTaxExempt ? true : undefined,
      };

      const hasFiscalData = Object.values(fiscalPayload).some((value) => value !== undefined);

      const result = await productsService.createProduct({
        code: data.code,
        description: data.description,
        shortDescription: data.shortDescription || undefined,
        ncmCode: data.ncmCode,
        cestCode: data.cestCode || undefined,
        unitOfMeasureId: data.unitOfMeasureId,
        merchandiseOriginId: data.merchandiseOriginId,
        productType: Number(data.productType) as ProductTypeEnum,
        salePrice: data.salePrice ? Number(data.salePrice) / 100 : undefined,
        costPrice: data.costPrice ? Number(data.costPrice) / 100 : undefined,
        barcode: data.barcode || undefined,
        fiscalConfig: hasFiscalData ? fiscalPayload : undefined,
      });

      navigate(`${ROUTES.PRODUCTS}/view/${result.id}`);
    } catch {
      setError('Erro ao criar produto. Verifique os dados e tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer
      title="Novo Produto"
      description="Cadastre um novo produto no catálogo"
      actions={
        <Button variant="outline" onClick={() => navigate(ROUTES.PRODUCTS)}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
      }
    >
      <form onSubmit={handleSubmit(onSubmit)}>
        {error && (
          <div className="flex items-center gap-2 p-3 mb-4 bg-destructive/10 text-destructive rounded-md">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        <Card>
          <CardContent className="space-y-6 p-6">
            <ProductAccordionFormSections
              control={control}
              register={register}
              errors={errors}
              isReadOnly={false}
              showProductData={showProductData}
              showFiscalConfig={showFiscalConfig}
              onToggleProductData={() => setShowProductData((prev) => !prev)}
              onToggleFiscalConfig={() => setShowFiscalConfig((prev) => !prev)}
              loadNcmOptions={loadNcmOptions}
              loadCestOptions={loadCestOptions}
              loadCfopOptions={loadCfopOptions}
              loadUnitOptions={loadUnitOptions}
              loadMerchandiseOriginOptions={loadMerchandiseOriginOptions}
              loadIcmsCstOptions={loadIcmsCstOptions}
              loadIpiCstOptions={loadIpiCstOptions}
              loadPisCstOptions={loadPisCstOptions}
              loadCofinsCstOptions={loadCofinsCstOptions}
              loadCsosnOptions={loadCsosnOptions}
              initialOptions={{}}
            />
          </CardContent>
        </Card>

        <div className="flex justify-end mt-4 gap-2">
          <Button type="button" variant="outline" onClick={() => navigate(ROUTES.PRODUCTS)}>
            Cancelar
          </Button>
          <Button type="submit" disabled={isSubmitting}>
            {isSubmitting ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" /> : <Save className="w-4 h-4 mr-2" />}
            Salvar
          </Button>
        </div>
      </form>
    </PageContainer>
  );
};

export default ProductCreatePage;
