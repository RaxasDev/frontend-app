import { Trash2 } from 'lucide-react';
import { Button, Input, Label, AsyncSelect } from '@/components/ui';
import type { EmitInvoiceItem } from '@/types';
import type { SearchSelectResult } from '@/types/common';

/**
 * Props de uma linha de item da NF-e.
 */
interface InvoiceItemRowProps {
  item: EmitInvoiceItem;
  index: number;
  onChange: (index: number, field: keyof EmitInvoiceItem, value: string | number) => void;
  onRemove: (index: number) => void;
  onProductSelect: (index: number, productId: string) => void;
  loadProductOptions: (search: string) => Promise<SearchSelectResult>;
  loadNcmOptions: (search: string) => Promise<SearchSelectResult>;
  loadCfopOptions: (search: string) => Promise<SearchSelectResult>;
  loadUnitOptions: (search: string) => Promise<SearchSelectResult>;
  loadOriginOptions: (search: string) => Promise<SearchSelectResult>;
  loadCestOptions: (search: string) => Promise<SearchSelectResult>;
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
}) => {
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
              if (value) {
                onProductSelect(index, value);
              }
            }}
            placeholder="Buscar produto cadastrado..."
            searchPlaceholder="Código ou descrição..."
            initialOption={item.productId ? { id: item.productId, label: `${item.productCode} - ${item.productDescription}` } : undefined}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="space-y-2">
          <Label>NCM *</Label>
          <AsyncSelect
            loadOptions={loadNcmOptions}
            value={item.ncmCode}
            onChange={(code) => onChange(index, 'ncmCode', code ?? '')}
            placeholder="Buscar NCM..."
            searchPlaceholder="Código ou descrição..."
            initialOption={item.ncmCode ? { id: item.ncmCode, label: item.ncmCode } : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label>CFOP *</Label>
          <AsyncSelect
            loadOptions={loadCfopOptions}
            value={String(item.cfop || '')}
            onChange={(code) => onChange(index, 'cfop', Number(code) || 0)}
            placeholder="Buscar CFOP..."
            searchPlaceholder="Código ou descrição..."
            initialOption={item.cfop ? { id: String(item.cfop), label: String(item.cfop) } : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label>Unidade *</Label>
          <AsyncSelect
            loadOptions={loadUnitOptions}
            value={item.unitOfMeasure}
            onChange={(code) => onChange(index, 'unitOfMeasure', code ?? '')}
            placeholder="Buscar..."
            searchPlaceholder="Código ou descrição..."
            initialOption={item.unitOfMeasure ? { id: item.unitOfMeasure, label: item.unitOfMeasure } : undefined}
          />
        </div>
        <div className="space-y-2">
          <Label>Origem</Label>
          <AsyncSelect
            loadOptions={loadOriginOptions}
            value={String(item.merchandiseOrigin)}
            onChange={(code) => onChange(index, 'merchandiseOrigin', Number(code) || 0)}
            placeholder="Buscar..."
            searchPlaceholder="Código ou descrição..."
            initialOption={{ id: String(item.merchandiseOrigin), label: String(item.merchandiseOrigin) }}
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
            onChange={(code) => onChange(index, 'cestCode', code ?? '')}
            placeholder="Buscar CEST..."
            searchPlaceholder="Código ou descrição..."
            initialOption={item.cestCode ? { id: item.cestCode, label: item.cestCode } : undefined}
          />
        </div>
      </div>
    </div>
  );
};

export default InvoiceItemRow;
