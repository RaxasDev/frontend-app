import { useState, useEffect, useCallback, useMemo } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useForm } from 'react-hook-form';
import { ArrowLeft, Edit } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Button, Card, CardContent } from '@/components/ui';
import { productsService } from '@/services/products';
import type { ProductDetail } from '@/types';
import { ROUTES } from '@/config/routes';
import { maskNCM } from '@/utils';
import ProductAccordionFormSections from './components/ProductAccordionFormSections';
import { useProductSearchOptions } from './hooks/useProductSearchOptions';
import type { ProductEditViewFormData } from './types';

/**
 * Página de visualização de produto (Portal do Cliente).
 */
const ProductViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showProductData, setShowProductData] = useState(true);
  const [showFiscalConfig, setShowFiscalConfig] = useState(true);
  const { loadNcmOptions, loadCestOptions, loadCfopOptions, loadUnitOptions, loadMerchandiseOriginOptions, loadIcmsCstOptions, loadIpiCstOptions, loadPisCstOptions, loadCofinsCstOptions, loadCsosnOptions } = useProductSearchOptions();

  const { register, control, reset, formState: { errors } } = useForm<ProductEditViewFormData>({
    defaultValues: {
      code: '',
      description: '',
      shortDescription: '',
      ncmCode: '',
      cestCode: '',
      unitOfMeasureId: '',
      merchandiseOriginId: '',
      productType: 0,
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

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await productsService.getProductById(id);
      setProduct(data);
      reset({
        code: data.code,
        description: data.description,
        shortDescription: data.shortDescription ?? '',
        ncmCode: data.ncmCode,
        cestCode: data.cestCode ?? '',
        unitOfMeasureId: data.unitOfMeasureId,
        merchandiseOriginId: data.merchandiseOriginId,
        productType: data.productType,
        salePrice: data.salePrice != null ? String(Math.round(data.salePrice * 100)) : '',
        costPrice: data.costPrice != null ? String(Math.round(data.costPrice * 100)) : '',
        barcode: data.barcode ?? '',
        fiscalConfig: {
          internalSaleCfop: data.fiscalConfig?.internalSaleCfop != null ? String(data.fiscalConfig.internalSaleCfop) : '',
          interstateSaleCfop: data.fiscalConfig?.interstateSaleCfop != null ? String(data.fiscalConfig.interstateSaleCfop) : '',
          icmsCst: data.fiscalConfig?.icmsCst ?? '',
          icmsCsosn: data.fiscalConfig?.icmsCsosn ?? '',
          icmsRate: data.fiscalConfig?.icmsRate != null ? String(data.fiscalConfig.icmsRate) : '',
          icmsBaseReduction: data.fiscalConfig?.icmsBaseReduction != null ? String(data.fiscalConfig.icmsBaseReduction) : '',
          icmsStRate: data.fiscalConfig?.icmsStRate != null ? String(data.fiscalConfig.icmsStRate) : '',
          icmsStMva: data.fiscalConfig?.icmsStMva != null ? String(data.fiscalConfig.icmsStMva) : '',
          ipiCst: data.fiscalConfig?.ipiCst ?? '',
          ipiRate: data.fiscalConfig?.ipiRate != null ? String(data.fiscalConfig.ipiRate) : '',
          ipiFrameworkCode: data.fiscalConfig?.ipiFrameworkCode ?? '',
          pisCst: data.fiscalConfig?.pisCst ?? '',
          pisRate: data.fiscalConfig?.pisRate != null ? String(data.fiscalConfig.pisRate) : '',
          cofinsCst: data.fiscalConfig?.cofinsCst ?? '',
          cofinsRate: data.fiscalConfig?.cofinsRate != null ? String(data.fiscalConfig.cofinsRate) : '',
          isTaxExempt: data.fiscalConfig?.isTaxExempt ?? false,
        },
      });
    } catch {
      navigate(ROUTES.PRODUCTS);
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate, reset]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  /** Opções iniciais para os AsyncSelects (baseado nos dados carregados). */
  const ncmInitialOption = useMemo(
    () => product?.ncmCode ? { id: product.ncmCode, label: maskNCM(product.ncmCode) } : undefined,
    [product?.ncmCode]
  );
  const cestInitialOption = useMemo(
    () => product?.cestCode ? { id: product.cestCode, label: product.cestCode } : undefined,
    [product?.cestCode]
  );
  const unitInitialOption = useMemo(
    () => product?.unitOfMeasureId ? { id: product.unitOfMeasureId, label: product.unitOfMeasure } : undefined,
    [product?.unitOfMeasureId, product?.unitOfMeasure]
  );
  const merchandiseOriginInitialOption = useMemo(
    () => product?.merchandiseOriginId ? { id: product.merchandiseOriginId, label: String(product.merchandiseOrigin) } : undefined,
    [product?.merchandiseOriginId, product?.merchandiseOrigin]
  );
  const icmsCstInitialOption = useMemo(
    () => product?.fiscalConfig?.icmsCst ? { id: product.fiscalConfig.icmsCst, label: product.fiscalConfig.icmsCst } : undefined,
    [product?.fiscalConfig?.icmsCst]
  );
  const icmsCsosnInitialOption = useMemo(
    () => product?.fiscalConfig?.icmsCsosn ? { id: product.fiscalConfig.icmsCsosn, label: product.fiscalConfig.icmsCsosn } : undefined,
    [product?.fiscalConfig?.icmsCsosn]
  );
  const ipiCstInitialOption = useMemo(
    () => product?.fiscalConfig?.ipiCst ? { id: product.fiscalConfig.ipiCst, label: product.fiscalConfig.ipiCst } : undefined,
    [product?.fiscalConfig?.ipiCst]
  );
  const pisCstInitialOption = useMemo(
    () => product?.fiscalConfig?.pisCst ? { id: product.fiscalConfig.pisCst, label: product.fiscalConfig.pisCst } : undefined,
    [product?.fiscalConfig?.pisCst]
  );
  const cofinsCstInitialOption = useMemo(
    () => product?.fiscalConfig?.cofinsCst ? { id: product.fiscalConfig.cofinsCst, label: product.fiscalConfig.cofinsCst } : undefined,
    [product?.fiscalConfig?.cofinsCst]
  );

  if (isLoading || !product) {
    return (
      <PageContainer title="Carregando...">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </PageContainer>
    );
  }

  return (
    <PageContainer
      title={product.description}
      description={`Código: ${product.code}`}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(ROUTES.PRODUCTS)}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <Button onClick={() => navigate(`${ROUTES.PRODUCTS}/edit/${id}`)}>
            <Edit className="w-4 h-4 mr-2" />
            Editar
          </Button>
        </div>
      }
    >
      <Card>
        <CardContent className="space-y-6 p-6">
          <ProductAccordionFormSections
            control={control}
            register={register}
            errors={errors}
            isReadOnly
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
            initialOptions={{
              ncm: ncmInitialOption,
              cest: cestInitialOption,
              unit: unitInitialOption,
              merchandiseOrigin: merchandiseOriginInitialOption,
              internalSaleCfop: product.fiscalConfig?.internalSaleCfop != null
                ? { id: String(product.fiscalConfig.internalSaleCfop), label: String(product.fiscalConfig.internalSaleCfop) }
                : undefined,
              interstateSaleCfop: product.fiscalConfig?.interstateSaleCfop != null
                ? { id: String(product.fiscalConfig.interstateSaleCfop), label: String(product.fiscalConfig.interstateSaleCfop) }
                : undefined,
              icmsCst: icmsCstInitialOption,
              icmsCsosn: icmsCsosnInitialOption,
              ipiCst: ipiCstInitialOption,
              pisCst: pisCstInitialOption,
              cofinsCst: cofinsCstInitialOption,
            }}
          />
        </CardContent>
      </Card>
    </PageContainer>
  );
};

export default ProductViewPage;
