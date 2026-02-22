import { Trash2 } from 'lucide-react';
import { Button, Input, Label, AsyncSelect } from '@/components/ui';
import type { EmitInvoiceItem } from '@/types';
import type { SearchSelectResult, SearchSelectItem, SearchSelectParams } from '@/types/common';

interface InvoiceItemRowProps {
  item: EmitInvoiceItem;
  index: number;
  onChange: (index: number, field: keyof EmitInvoiceItem, value: string | number) => void;
  onRemove: (index: number) => void;
  onProductSelect: (index: number, productId: string) => void;
  loadProductOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadNcmOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadCfopOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadUnitOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadOriginOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  loadCestOptions: (params: SearchSelectParams) => Promise<SearchSelectResult>;
  labels?: Record<string, string>;
  onLabelChange?: (index: number, field: string, label: string) => void;
  fieldErrors?: Record<string, string>;
}

/**
 * Linha de item para o formulário de emissão de NF-e.
 */
const InvoiceItemRow: React.FC<InvoiceItemRowProps> = ({
  item,
  index,
  onChange,
  onRemove,
  onProductSelect,
  loadProductOptions,
  loadNcmOptions,
  loadCfopOptions,
  loadUnitOptions,
  loadOriginOptions,
  loadCestOptions,
  labels = {},
  onLabelChange,
  fieldErrors = {},
}) => {
  const errorKey = (field: string) => `items.${index}.${field}`;

  const handleAsyncChange = (field: keyof EmitInvoiceItem, labelKey: string) =>
    (value: string | null, selectedItem: SearchSelectItem | null) => {
      const isNumeric = field === 'cfop' || field === 'merchandiseOrigin';
      onChange(index, field, isNumeric ? (Number(value) || 0) : (value ?? ''));
      if (selectedItem && onLabelChange) {
        onLabelChange(index, labelKey, selectedItem.label);
      }
    };

  return (
    <div className="p-4 rounded-lg border border-border space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">Item {index + 1}</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onRemove(index)} title="Remover item">
          <Trash2 className="w-4 h-4 text-destructive" />
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="sm:col-span-3 space-y-2">
          <Label>Produto *</Label>
          <AsyncSelect
            loadOptions={loadProductOptions}
            value={item.productId ?? ''}
            onChange={(value) => {
              if (value) onProductSelect(index, value);
            }}
            placeholder="Buscar produto cadastrado..."
            searchPlaceholder="Código ou descrição..."
            initialOption={item.productId ? { id: item.productId, label: `${item.productCode} - ${item.productDescription}` } : undefined}
          />
          {fieldErrors[errorKey('product')] && (
            <p className="text-xs text-destructive">{fieldErrors[errorKey('product')]}</p>
          )}
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="space-y-2">
          <Label>NCM *</Label>
          <AsyncSelect
            loadOptions={loadNcmOptions}
            value={item.ncmCode}
            onChange={handleAsyncChange('ncmCode', 'ncm')}
            placeholder="Buscar NCM..."
            searchPlaceholder="Código ou descrição..."
            initialOption={item.ncmCode ? { id: item.ncmCode, label: labels.ncm || item.ncmCode } : undefined}
          />
          {fieldErrors[errorKey('ncm')] && (
            <p className="text-xs text-destructive">{fieldErrors[errorKey('ncm')]}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label>CFOP *</Label>
          <AsyncSelect
            loadOptions={loadCfopOptions}
            value={String(item.cfop || '')}
            onChange={handleAsyncChange('cfop', 'cfop')}
            placeholder="Buscar CFOP..."
            searchPlaceholder="Código ou descrição..."
            initialOption={item.cfop ? { id: String(item.cfop), label: labels.cfop || String(item.cfop) } : undefined}
          />
          {fieldErrors[errorKey('cfop')] && (
            <p className="text-xs text-destructive">{fieldErrors[errorKey('cfop')]}</p>
          )}
        </div>
        <div className="space-y-2">
          <Label>Unidade *</Label>
          <AsyncSelect
            loadOptions={loadUnitOptions}
            value={item.unitOfMeasure}
            onChange={handleAsyncChange('unitOfMeasure', 'unit')}
            placeholder="Buscar..."
            searchPlaceholder="Código ou descrição..."
            initialOption={item.unitOfMeasure ? { id: item.unitOfMeasure, label: labels.unit || item.unitOfMeasure } : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label>Origem</Label>
          <AsyncSelect
            loadOptions={loadOriginOptions}
            value={String(item.merchandiseOrigin)}
            onChange={handleAsyncChange('merchandiseOrigin', 'origin')}
            placeholder="Buscar..."
            searchPlaceholder="Código ou descrição..."
            initialOption={{ id: String(item.merchandiseOrigin), label: labels.origin || String(item.merchandiseOrigin) }}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="space-y-2">
          <Label>Quantidade *</Label>
          <Input
            type="number"
            step="0.0001"
            min="0"
            placeholder="0"
            value={item.quantity || ''}
            onChange={(e) => onChange(index, 'quantity', parseFloat(e.target.value) || 0)}
            error={fieldErrors[errorKey('quantity')]}
          />
        </div>
        <div className="space-y-2">
          <Label>Preço Unitário *</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder="0,00"
            value={item.unitPrice || ''}
            onChange={(e) => onChange(index, 'unitPrice', parseFloat(e.target.value) || 0)}
            error={fieldErrors[errorKey('unitPrice')]}
          />
        </div>
        <div className="space-y-2">
          <Label>Desconto</Label>
          <Input
            type="number"
            step="0.01"
            min="0"
            placeholder="0,00"
            value={item.discountValue || ''}
            onChange={(e) => onChange(index, 'discountValue', parseFloat(e.target.value) || 0)}
          />
        </div>
        <div className="space-y-2">
          <Label>CEST</Label>
          <AsyncSelect
            loadOptions={loadCestOptions}
            value={item.cestCode ?? ''}
            onChange={handleAsyncChange('cestCode', 'cest')}
            placeholder="Buscar CEST..."
            searchPlaceholder="Código ou descrição..."
            initialOption={item.cestCode ? { id: item.cestCode, label: labels.cest || item.cestCode } : undefined}
          />
        </div>
      </div>
    </div>
  );
};

export default InvoiceItemRow;
