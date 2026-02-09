import { Trash2 } from 'lucide-react';
import { Button, Input, Label } from '@/components/ui';
import type { EmitInvoiceItem } from '@/types';

/**
 * Props de uma linha de item da NF-e.
 */
interface InvoiceItemRowProps {
  item: EmitInvoiceItem;
  index: number;
  onChange: (index: number, field: keyof EmitInvoiceItem, value: string | number) => void;
  onRemove: (index: number) => void;
}

/**
 * Linha de item para o formulário de emissão de NF-e.
 */
const InvoiceItemRow: React.FC<InvoiceItemRowProps> = ({ item, index, onChange, onRemove }) => {
  return (
    <div className="p-4 rounded-lg border border-border space-y-3">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-muted-foreground">Item {index + 1}</span>
        <Button variant="ghost" size="icon" className="h-7 w-7" onClick={() => onRemove(index)} title="Remover item">
          <Trash2 className="w-4 h-4 text-destructive" />
        </Button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <div className="space-y-2">
          <Label>Código *</Label>
          <Input
            placeholder="Código do produto"
            value={item.productCode}
            onChange={(e) => onChange(index, 'productCode', e.target.value)}
          />
        </div>
        <div className="sm:col-span-2 space-y-2">
          <Label>Descrição *</Label>
          <Input
            placeholder="Descrição do produto"
            value={item.productDescription}
            onChange={(e) => onChange(index, 'productDescription', e.target.value)}
          />
        </div>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="space-y-2">
          <Label>NCM *</Label>
          <Input
            placeholder="NCM"
            maxLength={8}
            value={item.ncmCode}
            onChange={(e) => onChange(index, 'ncmCode', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>CFOP *</Label>
          <Input
            placeholder="CFOP"
            type="number"
            value={item.cfop || ''}
            onChange={(e) => onChange(index, 'cfop', parseInt(e.target.value) || 0)}
          />
        </div>
        <div className="space-y-2">
          <Label>Unidade *</Label>
          <Input
            placeholder="UN"
            maxLength={6}
            value={item.unitOfMeasure}
            onChange={(e) => onChange(index, 'unitOfMeasure', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Origem</Label>
          <Input
            type="number"
            min="0"
            max="8"
            value={item.merchandiseOrigin}
            onChange={(e) => onChange(index, 'merchandiseOrigin', parseInt(e.target.value) || 0)}
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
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
      </div>
    </div>
  );
};

export default InvoiceItemRow;
