import { useState, useCallback, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { ArrowLeft, Send, Plus, AlertTriangle } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Button, Card, CardContent, CardHeader, CardTitle, Input, Select, Label } from '@/components/ui';
import { invoicesService } from '@/services/invoices';
import { productsService } from '@/services/products';
import type { ProductSearchSelectItem } from '@/types/product/Product';
import {
  InvoiceOperationTypeEnum,
  InvoicePurposeEnum,
  FreightModeEnum,
  InvoiceOperationTypeLabels,
  InvoicePurposeLabels,
  FreightModeLabels,
} from '@/types/invoice/enums';
import type { EmitInvoiceRecipient, EmitInvoiceItem, SearchSelectParams } from '@/types';
import { maskNCM } from '@/utils';
import { ROUTES } from '@/config/routes';
import RecipientForm from './components/RecipientForm';
import InvoiceItemRow from './components/InvoiceItemRow';
import { useInvoiceItemSearchOptions } from './hooks/useInvoiceItemSearchOptions';

const OPERATION_TYPE_OPTIONS = Object.entries(InvoiceOperationTypeLabels).map(
  ([value, label]) => ({ value, label })
);

const PURPOSE_OPTIONS = Object.entries(InvoicePurposeLabels).map(
  ([value, label]) => ({ value, label })
);

const FREIGHT_MODE_OPTIONS = Object.entries(FreightModeLabels).map(
  ([value, label]) => ({ value, label })
);

const OPERATION_NATURE_OPTIONS = [
  { value: 'Venda de mercadoria', label: 'Venda de mercadoria' },
  { value: 'Venda de produção do estabelecimento', label: 'Venda de produção do estabelecimento' },
  { value: 'Devolução de compra', label: 'Devolução de compra' },
  { value: 'Devolução de venda', label: 'Devolução de venda' },
  { value: 'Remessa para conserto', label: 'Remessa para conserto' },
  { value: 'Retorno de conserto', label: 'Retorno de conserto' },
  { value: 'Remessa para demonstração', label: 'Remessa para demonstração' },
  { value: 'Retorno de demonstração', label: 'Retorno de demonstração' },
  { value: 'Transferência de mercadoria', label: 'Transferência de mercadoria' },
  { value: 'Prestação de serviço', label: 'Prestação de serviço' },
  { value: 'Remessa para industrialização', label: 'Remessa para industrialização' },
  { value: 'Retorno de industrialização', label: 'Retorno de industrialização' },
  { value: 'Bonificação', label: 'Bonificação' },
  { value: 'Amostra grátis', label: 'Amostra grátis' },
  { value: 'Brinde', label: 'Brinde' },
  { value: 'Compra para comercialização', label: 'Compra para comercialização' },
  { value: 'Compra para industrialização', label: 'Compra para industrialização' },
  { value: 'Compra para uso e consumo', label: 'Compra para uso e consumo' },
  { value: 'Compra para ativo imobilizado', label: 'Compra para ativo imobilizado' },
  { value: 'Simples remessa', label: 'Simples remessa' },
];

/**
 * Cria um item vazio para emissão.
 */
const createEmptyItem = (): EmitInvoiceItem => ({
  productCode: '',
  productDescription: '',
  ncmCode: '',
  cfop: 0,
  unitOfMeasure: 'UN',
  quantity: 0,
  unitPrice: 0,
  discountValue: 0,
  merchandiseOrigin: 0,
});

/**
 * Página de emissão de NF-e (Portal do Cliente).
 */
const NfeCreatePage: React.FC = () => {
  const navigate = useNavigate();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const { loadNcmOptions, loadCfopOptions, loadUnitOptions, loadOriginOptions, loadCestOptions } = useInvoiceItemSearchOptions();
  const productsCacheRef = useRef<Map<string, ProductSearchSelectItem>>(new Map());

  const [operationType, setOperationType] = useState(String(InvoiceOperationTypeEnum.Outbound));
  const [purpose, setPurpose] = useState(String(InvoicePurposeEnum.Normal));
  const [operationNature, setOperationNature] = useState('Venda de mercadoria');
  const [freightMode, setFreightMode] = useState(String(FreightModeEnum.NoFreight));

  const [recipient, setRecipient] = useState<EmitInvoiceRecipient>({
    name: '', document: '',
  });

  const [items, setItems] = useState<EmitInvoiceItem[]>([createEmptyItem()]);
  const [freightValue, setFreightValue] = useState('0');
  const [insuranceValue, setInsuranceValue] = useState('0');
  const [otherExpensesValue, setOtherExpensesValue] = useState('0');
  const [additionalInfo, setAdditionalInfo] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [itemLabels, setItemLabels] = useState<Record<number, Record<string, string>>>({});

  const handleItemLabelChange = useCallback((itemIndex: number, field: string, label: string) => {
    setItemLabels(prev => ({
      ...prev,
      [itemIndex]: { ...prev[itemIndex], [field]: label },
    }));
  }, []);

  /**
   * Atualiza um campo do destinatário.
   */
  const handleRecipientChange = useCallback((field: keyof EmitInvoiceRecipient, value: string) => {
    setRecipient((prev) => ({ ...prev, [field]: value }));
  }, []);

  /**
   * Atualiza um campo de um item.
   */
  const handleItemChange = useCallback((index: number, field: keyof EmitInvoiceItem, value: string | number) => {
    setItems((prev) => prev.map((item, i) => i === index ? { ...item, [field]: value } : item));
  }, []);

  /**
   * Remove um item.
   */
  const handleRemoveItem = useCallback((index: number) => {
    setItems((prev) => prev.length > 1 ? prev.filter((_, i) => i !== index) : prev);
  }, []);

  /**
   * Adiciona um novo item.
   */
  const handleAddItem = useCallback(() => {
    setItems((prev) => [...prev, createEmptyItem()]);
  }, []);

  /**
   * Carrega opções de produtos para o AsyncSelect.
   */
  const loadProductOptions = useCallback(async ({ search, pageNumber }: SearchSelectParams) => {
    const products = await productsService.searchSelect({ search, pageNumber });
    products.forEach((p) => productsCacheRef.current.set(p.id, p));
    return {
      items: products.map((p) => ({ id: p.id, label: `${p.code} - ${p.description}` })),
      totalItems: products.length,
      hasMore: false,
    };
  }, []);

  /**
   * Preenche o item com dados do produto selecionado.
   */
  const handleProductSelect = useCallback((index: number, productId: string) => {
    const product = productsCacheRef.current.get(productId);
    if (!product) return;
    setItems((prev) =>
      prev.map((item, i) =>
        i === index
          ? {
              ...item,
              productId: product.id,
              productCode: product.code,
              productDescription: product.description,
              ncmCode: product.ncmCode ?? item.ncmCode,
              unitOfMeasure: product.unitOfMeasure ?? item.unitOfMeasure,
              unitPrice: product.salePrice ?? item.unitPrice,
              merchandiseOrigin: Number(product.merchandiseOriginCode),
              cestCode: product.cestCode ?? item.cestCode,
            }
          : item
      )
    );
    if (product.ncmCode) {
      handleItemLabelChange(index, 'ncm', maskNCM(product.ncmCode));
    }
  }, [handleItemLabelChange]);

  /**
   * Submete a emissão da NF-e.
   */
  const handleSubmit = async () => {
    const errors: Record<string, string> = {};
    if (!recipient.name) errors['recipient.name'] = 'Obrigatório';
    if (!recipient.document) errors['recipient.document'] = 'Obrigatório';

    items.forEach((item, idx) => {
      if (!item.productCode) errors[`items.${idx}.product`] = 'Obrigatório';
      if (!item.ncmCode) errors[`items.${idx}.ncm`] = 'Obrigatório';
      if (!item.cfop) errors[`items.${idx}.cfop`] = 'Obrigatório';
      if (!item.quantity) errors[`items.${idx}.quantity`] = 'Obrigatório';
      if (!item.unitPrice) errors[`items.${idx}.unitPrice`] = 'Obrigatório';
    });

    if (Object.keys(errors).length > 0) {
      setFieldErrors(errors);
      setError('Preencha todos os campos obrigatórios.');
      return;
    }

    setFieldErrors({});
    setIsSubmitting(true);
    setError(null);

    try {
      const result = await invoicesService.emitInvoice({
        operationType: Number(operationType) as InvoiceOperationTypeEnum,
        purpose: Number(purpose) as InvoicePurposeEnum,
        operationNature,
        freightMode: Number(freightMode) as FreightModeEnum,
        recipient,
        items,
        freightValue: parseFloat(freightValue) || 0,
        insuranceValue: parseFloat(insuranceValue) || 0,
        otherExpensesValue: parseFloat(otherExpensesValue) || 0,
        additionalInfo: additionalInfo || undefined,
      });

      navigate(`${ROUTES.NFE}/view/${result.invoiceId}`);
    } catch {
      setError('Erro ao emitir NF-e. Verifique os dados e tente novamente.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <PageContainer
      title="Emitir NF-e"
      description="Preencha os dados para emissão da nota fiscal"
      actions={
        <Button variant="outline" onClick={() => navigate(ROUTES.NFE)}>
          <ArrowLeft className="w-4 h-4 mr-2" />
          Voltar
        </Button>
      }
    >
      <div className="space-y-4 pr-4">
        {error && (
          <div className="flex items-center gap-2 p-3 bg-destructive/10 text-destructive rounded-md">
            <AlertTriangle className="w-4 h-4" />
            <span className="text-sm">{error}</span>
          </div>
        )}

        {/* Configuração */}
        <Card>
          <CardHeader><CardTitle>Configuração</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Tipo de Operação *</Label>
                <Select options={OPERATION_TYPE_OPTIONS} value={operationType} onChange={(e) => setOperationType(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Finalidade *</Label>
                <Select options={PURPOSE_OPTIONS} value={purpose} onChange={(e) => setPurpose(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Modalidade de Frete *</Label>
                <Select options={FREIGHT_MODE_OPTIONS} value={freightMode} onChange={(e) => setFreightMode(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Natureza da Operação *</Label>
              <Select
                options={OPERATION_NATURE_OPTIONS}
                value={operationNature}
                onChange={(e) => setOperationNature(e.target.value)}
                placeholder="Selecione a natureza..."
              />
            </div>
          </CardContent>
        </Card>

        {/* Destinatário */}
        <Card>
          <CardHeader><CardTitle>Destinatário</CardTitle></CardHeader>
          <CardContent>
            <RecipientForm recipient={recipient} onChange={handleRecipientChange} fieldErrors={fieldErrors} />
          </CardContent>
        </Card>

        {/* Itens */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>Itens ({items.length})</CardTitle>
              <Button variant="outline" size="sm" onClick={handleAddItem}>
                <Plus className="w-4 h-4 mr-1" />
                Adicionar Item
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-3">
            {items.map((item, index) => (
              <InvoiceItemRow
                key={index}
                item={item}
                index={index}
                onChange={handleItemChange}
                onRemove={handleRemoveItem}
                onProductSelect={handleProductSelect}
                loadProductOptions={loadProductOptions}
                loadNcmOptions={loadNcmOptions}
                loadCfopOptions={loadCfopOptions}
                loadUnitOptions={loadUnitOptions}
                loadOriginOptions={loadOriginOptions}
                loadCestOptions={loadCestOptions}
                labels={itemLabels[index] || {}}
                onLabelChange={handleItemLabelChange}
                fieldErrors={fieldErrors}
              />
            ))}
          </CardContent>
        </Card>

        {/* Valores adicionais */}
        <Card>
          <CardHeader><CardTitle>Valores Adicionais</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="space-y-2">
                <Label>Frete</Label>
                <Input type="number" step="0.01" min="0" value={freightValue} onChange={(e) => setFreightValue(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Seguro</Label>
                <Input type="number" step="0.01" min="0" value={insuranceValue} onChange={(e) => setInsuranceValue(e.target.value)} />
              </div>
              <div className="space-y-2">
                <Label>Outras Despesas</Label>
                <Input type="number" step="0.01" min="0" value={otherExpensesValue} onChange={(e) => setOtherExpensesValue(e.target.value)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>Informações Complementares</Label>
              <textarea
                className="w-full min-h-[80px] p-3 rounded-md border border-input bg-background text-sm resize-y focus:outline-none focus:ring-2 focus:ring-ring"
                placeholder="Informações adicionais (opcional)"
                value={additionalInfo}
                onChange={(e) => setAdditionalInfo(e.target.value)}
              />
            </div>
          </CardContent>
        </Card>

        {/* Botões */}
        <div className="flex justify-end gap-2 overflow-hidden">
          <Button variant="outline" onClick={() => navigate(ROUTES.NFE)}>
            Cancelar
          </Button>
          <Button onClick={handleSubmit} disabled={isSubmitting}>
            {isSubmitting ? <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" /> : <Send className="w-4 h-4 mr-2" />}
            Emitir NF-e
          </Button>
        </div>
      </div>
    </PageContainer>
  );
};

export default NfeCreatePage;
