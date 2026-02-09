import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import type { InvoiceItem } from '@/types';
import { maskCurrency } from '@/utils';

/**
 * Props da tabela de itens da NF-e.
 */
interface InvoiceItemsTableProps {
  items: InvoiceItem[];
}

/**
 * Tabela de itens de uma NF-e.
 */
const InvoiceItemsTable: React.FC<InvoiceItemsTableProps> = ({ items }) => {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Itens ({items.length})</CardTitle>
      </CardHeader>
      <CardContent className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-border">
              <th className="text-left py-2 px-3 text-muted-foreground font-medium">#</th>
              <th className="text-left py-2 px-3 text-muted-foreground font-medium">Produto</th>
              <th className="text-left py-2 px-3 text-muted-foreground font-medium">NCM</th>
              <th className="text-right py-2 px-3 text-muted-foreground font-medium">CFOP</th>
              <th className="text-right py-2 px-3 text-muted-foreground font-medium">Qtd.</th>
              <th className="text-right py-2 px-3 text-muted-foreground font-medium">Vl. Unit.</th>
              <th className="text-right py-2 px-3 text-muted-foreground font-medium">Desconto</th>
              <th className="text-right py-2 px-3 text-muted-foreground font-medium">Total</th>
            </tr>
          </thead>
          <tbody>
            {items.map((item) => (
              <tr key={item.id} className="border-b border-border/50">
                <td className="py-2 px-3 text-muted-foreground">{item.itemNumber}</td>
                <td className="py-2 px-3">
                  <div className="flex flex-col">
                    <span className="font-medium">{item.productDescription}</span>
                    <span className="text-xs text-muted-foreground">{item.productCode}</span>
                  </div>
                </td>
                <td className="py-2 px-3 font-mono text-xs">{item.ncmCode}</td>
                <td className="py-2 px-3 text-right">{item.cfop}</td>
                <td className="py-2 px-3 text-right">
                  {item.quantity} {item.unitOfMeasure}
                </td>
                <td className="py-2 px-3 text-right">{maskCurrency(item.unitPrice)}</td>
                <td className="py-2 px-3 text-right">
                  {item.discountValue > 0 ? maskCurrency(item.discountValue) : '-'}
                </td>
                <td className="py-2 px-3 text-right font-medium">{maskCurrency(item.totalPrice)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </CardContent>
    </Card>
  );
};

export default InvoiceItemsTable;
