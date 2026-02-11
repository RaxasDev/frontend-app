import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { ArrowLeft, Save, AlertTriangle } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Select, Label, AsyncSelect, MaskedInput } from '@/components/ui';
import { productsService } from '@/services/products';
import { ROUTES } from '@/config/routes';
import { productSchema, type ProductFormData } from '@/schemas';
import { ProductTypeEnum } from '@/types/product/enums';
import { PRODUCT_TYPE_OPTIONS, MERCHANDISE_ORIGIN_OPTIONS } from './constants';
import { useProductSearchOptions } from './hooks/useProductSearchOptions';

/**
 * Página de criação de produto (Portal do Cliente).
 */
const ProductCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { loadNcmOptions, loadCestOptions, loadUnitOptions } = useProductSearchOptions();

  const { register, handleSubmit, control, formState: { errors } } = useForm<ProductFormData>({
    resolver: zodResolver(productSchema),
    defaultValues: {
      code: '',
      description: '',
      shortDescription: '',
      ncmCode: '',
      cestCode: '',
      unitOfMeasure: 'UN',
      merchandiseOrigin: 0,
      productType: ProductTypeEnum.ResaleMerchandise,
      salePrice: '',
      costPrice: '',
      barcode: '',
      taxableBarcode: '',
    },
  });

  /**
   * Submete o formulário.
   */
  const onSubmit = async (data: ProductFormData) => {
    setIsSubmitting(true);
    setError(null);

    try {
       const result = await productsService.createProduct({
         code: data.code,
         description: data.description,
         shortDescription: data.shortDescription || undefined,
         ncmCode: data.ncmCode,
         cestCode: data.cestCode || undefined,
         unitOfMeasure: data.unitOfMeasure,
         merchandiseOrigin: Number(data.merchandiseOrigin),
         productType: Number(data.productType) as ProductTypeEnum,
         salePrice: data.salePrice ? Number(data.salePrice) / 100 : undefined,
         costPrice: data.costPrice ? Number(data.costPrice) / 100 : undefined,
         barcode: data.barcode || undefined,
         taxableBarcode: data.taxableBarcode || undefined,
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
          <CardHeader><CardTitle>Dados do Produto</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Código *</Label>
                <Input id="code" placeholder="Ex: PROD001" {...register('code')} />
                {errors.code?.message && <span className="text-xs text-destructive">{errors.code.message}</span>}
              </div>
              <div className="space-y-2">
                <Label>Tipo *</Label>
                <Controller
                  name="productType"
                  control={control}
                  render={({ field }) => (
                    <Select
                      options={PRODUCT_TYPE_OPTIONS}
                      value={String(field.value)}
                      onChange={(e) => field.onChange(Number(e.target.value))}
                    />
                  )}
                />
                {errors.productType?.message && <span className="text-xs text-destructive">{errors.productType.message}</span>}
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição *</Label>
              <Input id="description" placeholder="Descrição completa do produto" {...register('description')} />
              {errors.description?.message && <span className="text-xs text-destructive">{errors.description.message}</span>}
            </div>

            <div className="space-y-2">
              <Label htmlFor="shortDescription">Descrição Resumida</Label>
              <Input id="shortDescription" placeholder="Descrição curta para NF-e" {...register('shortDescription')} />
              {errors.shortDescription?.message && <span className="text-xs text-destructive">{errors.shortDescription.message}</span>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>NCM *</Label>
                <Controller
                  name="ncmCode"
                  control={control}
                  render={({ field }) => (
                    <AsyncSelect
                      loadOptions={loadNcmOptions}
                      value={field.value}
                      onChange={(code) => field.onChange(code ?? '')}
                      placeholder="Buscar NCM..."
                      searchPlaceholder="Digite o código ou descrição..."
                    />
                  )}
                />
                {errors.ncmCode?.message && <span className="text-xs text-destructive">{errors.ncmCode.message}</span>}
              </div>
              <div className="space-y-2">
                <Label>CEST</Label>
                <Controller
                  name="cestCode"
                  control={control}
                  render={({ field }) => (
                    <AsyncSelect
                      loadOptions={loadCestOptions}
                      value={field.value}
                      onChange={(code) => field.onChange(code ?? '')}
                      placeholder="Buscar CEST..."
                      searchPlaceholder="Digite o código ou descrição..."
                    />
                  )}
                />
                {errors.cestCode?.message && <span className="text-xs text-destructive">{errors.cestCode.message}</span>}
              </div>
              <div className="space-y-2">
                <Label>Unidade *</Label>
                <Controller
                  name="unitOfMeasure"
                  control={control}
                  render={({ field }) => (
                    <AsyncSelect
                      loadOptions={loadUnitOptions}
                      value={field.value}
                      onChange={(code) => field.onChange(code ?? '')}
                      placeholder="Buscar unidade..."
                      searchPlaceholder="Digite o código ou descrição..."
                      initialOption={field.value ? { id: field.value, label: field.value } : undefined}
                    />
                  )}
                />
                {errors.unitOfMeasure?.message && <span className="text-xs text-destructive">{errors.unitOfMeasure.message}</span>}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Origem da Mercadoria *</Label>
              <Controller
                name="merchandiseOrigin"
                control={control}
                render={({ field }) => (
                  <Select
                    options={MERCHANDISE_ORIGIN_OPTIONS}
                    value={String(field.value)}
                    onChange={(e) => field.onChange(Number(e.target.value))}
                  />
                )}
              />
              {errors.merchandiseOrigin?.message && <span className="text-xs text-destructive">{errors.merchandiseOrigin.message}</span>}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>Preço de Venda</Label>
                <Controller
                  name="salePrice"
                  control={control}
                  render={({ field }) => (
                    <MaskedInput
                      mask="currency"
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="R$ 0,00"
                    />
                  )}
                />
                {errors.salePrice?.message && <span className="text-xs text-destructive">{errors.salePrice.message}</span>}
              </div>
              <div className="space-y-2">
                <Label>Preço de Custo</Label>
                <Controller
                  name="costPrice"
                  control={control}
                  render={({ field }) => (
                    <MaskedInput
                      mask="currency"
                      value={field.value}
                      onChange={field.onChange}
                      placeholder="R$ 0,00"
                    />
                  )}
                />
                {errors.costPrice?.message && <span className="text-xs text-destructive">{errors.costPrice.message}</span>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="barcode">Código de Barras</Label>
                <Input id="barcode" placeholder="EAN/GTIN" maxLength={14} {...register('barcode')} />
                {errors.barcode?.message && <span className="text-xs text-destructive">{errors.barcode.message}</span>}
              </div>
              <div className="space-y-2">
                <Label htmlFor="taxableBarcode">Cód. Barras Tributável</Label>
                <Input id="taxableBarcode" placeholder="EAN/GTIN tributável" maxLength={14} {...register('taxableBarcode')} />
                {errors.taxableBarcode?.message && <span className="text-xs text-destructive">{errors.taxableBarcode.message}</span>}
              </div>
            </div>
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
