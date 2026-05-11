import { Controller, type Control, type FieldErrors, type UseFormRegister } from 'react-hook-form';
import { ChevronDown, ChevronUp, Package, Settings } from 'lucide-react';
import { AsyncSelect, Checkbox, Input, Label, MaskedInput, Select } from '@/components/ui';
import { PRODUCT_TYPE_OPTIONS } from '../constants';
import type { ProductEditViewFormData, ProductFormInitialOptions } from '../types';
import type { SearchSelectParams, SearchSelectResult } from '@/types';

interface ProductAccordionFormSectionsProps {
  control: Control<ProductEditViewFormData>;
  register: UseFormRegister<ProductEditViewFormData>;
  errors: FieldErrors<ProductEditViewFormData>;
  isReadOnly: boolean;
  disableCode?: boolean;
  showProductData: boolean;
  showFiscalConfig: boolean;
  onToggleProductData: () => void;
  onToggleFiscalConfig: () => void;
  loadNcmOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadCestOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadCfopOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadUnitOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadMerchandiseOriginOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadIcmsCstOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadIpiCstOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadPisCstOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadCofinsCstOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadCsosnOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  initialOptions: ProductFormInitialOptions;
}

const ProductAccordionFormSections: React.FC<ProductAccordionFormSectionsProps> = ({
  control,
  register,
  errors,
  isReadOnly,
  disableCode = false,
  showProductData,
  showFiscalConfig,
  onToggleProductData,
  onToggleFiscalConfig,
  loadNcmOptions,
  loadCestOptions,
  loadCfopOptions,
  loadUnitOptions,
  loadMerchandiseOriginOptions,
  loadIcmsCstOptions,
  loadIpiCstOptions,
  loadPisCstOptions,
  loadCofinsCstOptions,
  loadCsosnOptions,
  initialOptions,
}) => {
  return (
    <>
      <div className="space-y-4">
        <button
          type="button"
          onClick={onToggleProductData}
          className="flex items-center gap-2 text-lg font-semibold border-b border-border pb-2 w-full text-left hover:text-primary transition-colors"
        >
          <Package className="w-5 h-5" />
          <span>Dados do Produto</span>
          {showProductData ? <ChevronUp className="w-4 h-4 ml-auto" /> : <ChevronDown className="w-4 h-4 ml-auto" />}
        </button>

        {showProductData && (
          <div className="space-y-4 animate-in slide-in-from-top-2 duration-200">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="code">Código</Label>
                <Input id="code" {...register('code')} disabled={isReadOnly || disableCode} error={errors.code?.message} />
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
                      error={errors.productType?.message}
                      disabled={isReadOnly}
                    />
                  )}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">Descrição *</Label>
              <Input id="description" {...register('description')} error={errors.description?.message} disabled={isReadOnly} />
            </div>

            <div className="space-y-2">
              <Label htmlFor="shortDescription">Descrição Resumida</Label>
              <Input id="shortDescription" {...register('shortDescription')} error={errors.shortDescription?.message} disabled={isReadOnly} />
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
                      initialOption={initialOptions.ncm}
                      disabled={isReadOnly}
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
                      initialOption={initialOptions.cest}
                      disabled={isReadOnly}
                    />
                  )}
                />
                {errors.cestCode?.message && <span className="text-xs text-destructive">{errors.cestCode.message}</span>}
              </div>

              <div className="space-y-2">
                <Label>Unidade *</Label>
                <Controller
                  name="unitOfMeasureId"
                  control={control}
                  render={({ field }) => (
                    <AsyncSelect
                      loadOptions={loadUnitOptions}
                      value={field.value}
                      onChange={(value) => field.onChange(value ?? '')}
                      placeholder="Buscar unidade..."
                      searchPlaceholder="Digite o código ou descrição..."
                      initialOption={initialOptions.unit}
                      disabled={isReadOnly}
                    />
                  )}
                />
                {errors.unitOfMeasureId?.message && <span className="text-xs text-destructive">{errors.unitOfMeasureId.message}</span>}
              </div>
            </div>

            <div className="space-y-2">
              <Label>Origem da Mercadoria *</Label>
              <Controller
                name="merchandiseOriginId"
                control={control}
                render={({ field }) => (
                  <AsyncSelect
                    loadOptions={loadMerchandiseOriginOptions}
                    value={field.value}
                    onChange={(value) => field.onChange(value ?? '')}
                    placeholder="Buscar origem..."
                    searchPlaceholder="Digite o código ou descrição..."
                    initialOption={initialOptions.merchandiseOrigin}
                    disabled={isReadOnly}
                  />
                )}
              />
              {errors.merchandiseOriginId?.message && <span className="text-xs text-destructive">{errors.merchandiseOriginId.message}</span>}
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
                      disabled={isReadOnly}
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
                      disabled={isReadOnly}
                    />
                  )}
                />
                {errors.costPrice?.message && <span className="text-xs text-destructive">{errors.costPrice.message}</span>}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="barcode">Código de Barras</Label>
                <Input id="barcode" maxLength={14} {...register('barcode')} error={errors.barcode?.message} disabled={isReadOnly} />
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="space-y-4">
        <button
          type="button"
          onClick={onToggleFiscalConfig}
          className="flex items-center gap-2 text-lg font-semibold border-b border-border pb-2 w-full text-left hover:text-primary transition-colors"
        >
          <Settings className="w-5 h-5" />
          <span>Configuração Fiscal</span>
          {showFiscalConfig ? <ChevronUp className="w-4 h-4 ml-auto" /> : <ChevronDown className="w-4 h-4 ml-auto" />}
        </button>

        {showFiscalConfig && (
          <div className="grid gap-4 md:grid-cols-2 animate-in slide-in-from-top-2 duration-200">
            <div className="md:col-span-2 font-medium text-sm text-muted-foreground">CFOP</div>

            <div className="space-y-2">
              <Label>CFOP Venda Interna</Label>
              <Controller
                name="fiscalConfig.internalSaleCfop"
                control={control}
                render={({ field }) => (
                  <AsyncSelect
                    loadOptions={loadCfopOptions}
                    value={field.value}
                    onChange={(value) => field.onChange(value ?? '')}
                    placeholder="Buscar CFOP..."
                    searchPlaceholder="Digite o código ou descrição..."
                    initialOption={initialOptions.internalSaleCfop}
                    disabled={isReadOnly}
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label>CFOP Venda Interestadual</Label>
              <Controller
                name="fiscalConfig.interstateSaleCfop"
                control={control}
                render={({ field }) => (
                  <AsyncSelect
                    loadOptions={loadCfopOptions}
                    value={field.value}
                    onChange={(value) => field.onChange(value ?? '')}
                    placeholder="Buscar CFOP..."
                    searchPlaceholder="Digite o código ou descrição..."
                    initialOption={initialOptions.interstateSaleCfop}
                    disabled={isReadOnly}
                  />
                )}
              />
            </div>

            <div className="md:col-span-2 font-medium text-sm text-muted-foreground mt-2">ICMS</div>

            <div className="space-y-2">
              <Label>ICMS CST</Label>
              <Controller
                name="fiscalConfig.icmsCst"
                control={control}
                render={({ field }) => (
                  <AsyncSelect
                    loadOptions={loadIcmsCstOptions}
                    value={field.value}
                    onChange={(value) => field.onChange(value ?? '')}
                    placeholder="Buscar CST..."
                    searchPlaceholder="Digite o código ou descrição..."
                    initialOption={initialOptions.icmsCst}
                    disabled={isReadOnly}
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label>ICMS CSOSN</Label>
              <Controller
                name="fiscalConfig.icmsCsosn"
                control={control}
                render={({ field }) => (
                  <AsyncSelect
                    loadOptions={loadCsosnOptions}
                    value={field.value}
                    onChange={(value) => field.onChange(value ?? '')}
                    placeholder="Buscar CSOSN..."
                    searchPlaceholder="Digite o código ou descrição..."
                    initialOption={initialOptions.icmsCsosn}
                    disabled={isReadOnly}
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fiscal-icms-rate">Alíquota ICMS</Label>
              <Input id="fiscal-icms-rate" type="number" step="0.01" {...register('fiscalConfig.icmsRate')} disabled={isReadOnly} />
              <span className="text-xs text-muted-foreground">Valor percentual (%)</span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fiscal-icms-reduction">Redução Base ICMS</Label>
              <Input id="fiscal-icms-reduction" type="number" step="0.01" {...register('fiscalConfig.icmsBaseReduction')} disabled={isReadOnly} />
              <span className="text-xs text-muted-foreground">Valor percentual (%)</span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fiscal-icms-st-rate">Alíquota ICMS ST</Label>
              <Input id="fiscal-icms-st-rate" type="number" step="0.01" {...register('fiscalConfig.icmsStRate')} disabled={isReadOnly} />
              <span className="text-xs text-muted-foreground">Valor percentual (%)</span>
            </div>

            <div className="space-y-2">
              <Label htmlFor="fiscal-icms-st-mva">MVA ICMS ST</Label>
              <Input id="fiscal-icms-st-mva" type="number" step="0.01" {...register('fiscalConfig.icmsStMva')} disabled={isReadOnly} />
              <span className="text-xs text-muted-foreground">Valor percentual (%)</span>
            </div>

            <div className="md:col-span-2 font-medium text-sm text-muted-foreground mt-2">IPI</div>

            <div className="space-y-2">
              <Label>IPI CST</Label>
              <Controller
                name="fiscalConfig.ipiCst"
                control={control}
                render={({ field }) => (
                  <AsyncSelect
                    loadOptions={loadIpiCstOptions}
                    value={field.value}
                    onChange={(value) => field.onChange(value ?? '')}
                    placeholder="Buscar CST..."
                    searchPlaceholder="Digite o código ou descrição..."
                    initialOption={initialOptions.ipiCst}
                    disabled={isReadOnly}
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fiscal-ipi-rate">Alíquota IPI</Label>
              <Input id="fiscal-ipi-rate" type="number" step="0.01" {...register('fiscalConfig.ipiRate')} disabled={isReadOnly} />
              <span className="text-xs text-muted-foreground">Valor percentual (%)</span>
            </div>

            <div className="space-y-2 md:col-span-2">
              <Label htmlFor="fiscal-ipi-framework">Enquadramento IPI</Label>
              <Input id="fiscal-ipi-framework" {...register('fiscalConfig.ipiFrameworkCode')} disabled={isReadOnly} />
            </div>

            <div className="md:col-span-2 font-medium text-sm text-muted-foreground mt-2">PIS</div>

            <div className="space-y-2">
              <Label>PIS CST</Label>
              <Controller
                name="fiscalConfig.pisCst"
                control={control}
                render={({ field }) => (
                  <AsyncSelect
                    loadOptions={loadPisCstOptions}
                    value={field.value}
                    onChange={(value) => field.onChange(value ?? '')}
                    placeholder="Buscar CST..."
                    searchPlaceholder="Digite o código ou descrição..."
                    initialOption={initialOptions.pisCst}
                    disabled={isReadOnly}
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fiscal-pis-rate">Alíquota PIS</Label>
              <Input id="fiscal-pis-rate" type="number" step="0.01" {...register('fiscalConfig.pisRate')} disabled={isReadOnly} />
              <span className="text-xs text-muted-foreground">Valor percentual (%)</span>
            </div>

            <div className="md:col-span-2 font-medium text-sm text-muted-foreground mt-2">COFINS</div>

            <div className="space-y-2">
              <Label>COFINS CST</Label>
              <Controller
                name="fiscalConfig.cofinsCst"
                control={control}
                render={({ field }) => (
                  <AsyncSelect
                    loadOptions={loadCofinsCstOptions}
                    value={field.value}
                    onChange={(value) => field.onChange(value ?? '')}
                    placeholder="Buscar CST..."
                    searchPlaceholder="Digite o código ou descrição..."
                    initialOption={initialOptions.cofinsCst}
                    disabled={isReadOnly}
                  />
                )}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="fiscal-cofins-rate">Alíquota COFINS</Label>
              <Input id="fiscal-cofins-rate" type="number" step="0.01" {...register('fiscalConfig.cofinsRate')} disabled={isReadOnly} />
              <span className="text-xs text-muted-foreground">Valor percentual (%)</span>
            </div>

            <div className="md:col-span-2">
              <Controller
                name="fiscalConfig.isTaxExempt"
                control={control}
                render={({ field }) => (
                  <Checkbox
                    checked={field.value}
                    onChange={(event) => field.onChange(event.target.checked)}
                    disabled={isReadOnly}
                    label="Isento de impostos"
                  />
                )}
              />
            </div>
          </div>
        )}
      </div>
    </>
  );
};

export default ProductAccordionFormSections;
