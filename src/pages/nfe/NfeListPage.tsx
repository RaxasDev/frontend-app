import { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, RefreshCw, AlertTriangle, FileText, Eye, Plus, Hash } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import {
  Button,
  Input,
  Select,
  ResponsiveDataTable,
  Badge,
  Card,
  CardContent,
  type SortState,
  type ColumnDef,
} from '@/components/ui';
import { useDebounce } from '@/hooks';
import { invoicesService } from '@/services/invoices';
import { InvoiceStatusEnum } from '@/types/invoice/enums';
import { InvoiceOperationTypeLabels } from '@/types/invoice/enums';
import type { Invoice } from '@/types';
import { ROUTES } from '@/config/routes';
import { formatDate, maskCurrency, formatCPF, formatCNPJ, onlyNumbers, toTitleCase } from '@/utils';
import { invoiceStatusConfig, INVOICE_STATUS_OPTIONS } from './constants';
import VoidNumberRangeModal from './components/VoidNumberRangeModal';

/**
 * Tamanho padrão da página.
 */
const DEFAULT_PAGE_SIZE = 10;

/**
 * Página de listagem de NF-e do cliente.
 */
const NfeListPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [sortState, setSortState] = useState<SortState>({ column: null, direction: null });
  const [isLoading, setIsLoading] = useState(false);
  const [invoices, setInvoices] = useState<Invoice[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState<string | null>(null);
  const [voidModalOpen, setVoidModalOpen] = useState(false);

  const debouncedSearchTerm = useDebounce(searchTerm);

  /**
   * Carrega as notas fiscais do cliente.
   */
  const loadInvoices = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await invoicesService.getInvoices({
        pageNumber: currentPage,
        pageSize,
        orderBy: sortState.column || undefined,
        orderDescending: sortState.direction === 'desc',
        search: debouncedSearchTerm || undefined,
        invoiceStatus: statusFilter ? Number(statusFilter) as InvoiceStatusEnum : undefined,
      });

      setInvoices(result.items);
      setTotalItems(result.totalItems);
    } catch {
      setError('Erro ao carregar notas fiscais. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearchTerm, statusFilter, sortState]);

  useEffect(() => {
    loadInvoices();
  }, [loadInvoices]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm, statusFilter]);

  const totalPages = Math.ceil(totalItems / pageSize);

  const handleView = useCallback((id: string) => {
    navigate(`${ROUTES.NFE}/view/${id}`);
  }, [navigate]);

  const handleCreate = useCallback(() => {
    navigate(`${ROUTES.NFE}/create`);
  }, [navigate]);

  /**
   * Definição das colunas da tabela.
   */
  const columns: ColumnDef<Invoice>[] = useMemo(
    () => [
      {
        id: 'number',
        header: 'NF-e',
        accessor: 'number',
        sortable: true,
        isPrimary: true,
        cell: (inv) => (
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
              <FileText className="w-4 h-4 text-primary" />
            </div>
            <div className="flex flex-col min-w-0 overflow-hidden">
              <span className="font-medium truncate">
                {inv.number ? `Nº ${inv.number}` : 'Sem número'}
              </span>
              <span className="text-xs text-muted-foreground truncate">
                Série {inv.series} | {toTitleCase(inv.operationNature)}
              </span>
            </div>
          </div>
        ),
      },
      {
        id: 'recipientName',
        header: 'Destinatário',
        accessor: 'recipientName',
        sortable: true,
        cell: (inv) => (
          <div className="flex flex-col min-w-0">
            <span className="truncate max-w-[200px]">{toTitleCase(inv.recipientName)}</span>
            <span className="text-xs text-muted-foreground">
              {onlyNumbers(inv.recipientDocument).length <= 11
                ? formatCPF(inv.recipientDocument)
                : formatCNPJ(inv.recipientDocument)}
            </span>
          </div>
        ),
      },
      {
        id: 'operationType',
        header: 'Operação',
        accessor: (inv) => InvoiceOperationTypeLabels[inv.operationType] ?? '-',
        sortable: true,
      },
      {
        id: 'totalInvoiceValue',
        header: 'Valor Total',
        accessor: 'totalInvoiceValue',
        sortable: true,
        cell: (inv) => <span className="font-medium">{maskCurrency(inv.totalInvoiceValue)}</span>,
      },
      {
        id: 'invoiceStatus',
        header: 'Status',
        accessor: 'invoiceStatus',
        sortable: true,
        cell: (inv) => {
          const config = invoiceStatusConfig[inv.invoiceStatus];
          return <Badge variant={config.variant}>{config.label}</Badge>;
        },
      },
      {
        id: 'emissionDate',
        header: 'Emissão',
        accessor: (inv) => inv.emissionDate ? formatDate(inv.emissionDate) : '-',
        sortable: true,
      },
      {
        id: 'actions',
        header: '',
        accessor: () => null,
        width: '60px',
        align: 'center',
        showOnMobile: true,
        cell: (inv) => (
          <Button variant="ghost" size="icon" className="h-8 w-8" title="Visualizar" onClick={() => handleView(inv.id)}>
            <Eye className="w-4 h-4" />
          </Button>
        ),
      },
    ],
    [handleView]
  );

  return (
    <PageContainer
      title="Minhas NF-e"
      description="Suas notas fiscais eletrônicas"
      actions={
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => setVoidModalOpen(true)}>
            <Hash className="w-4 h-4" />
            <span className="hidden sm:inline ml-1">Inutilizar</span>
          </Button>
          <Button variant="outline" onClick={loadInvoices} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline ml-2">Atualizar</span>
          </Button>
          <Button onClick={handleCreate}>
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline ml-1">Emitir NF-e</span>
          </Button>
        </div>
      }
    >
      <Card fill>
        <CardContent fill>
          <div className="flex flex-col sm:flex-row p-3 gap-3 flex-shrink-0 border-b border-border">
            <div className="flex-1">
              <Input
                placeholder="Buscar por número, destinatário ou chave..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
                className="max-w-sm"
              />
            </div>
            <Select
              options={INVOICE_STATUS_OPTIONS}
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-44"
            />
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 flex-shrink-0 bg-destructive/10 text-destructive border-b border-border">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <ResponsiveDataTable
            data={invoices}
            columns={columns}
            keyExtractor={(inv) => inv.id}
            isLoading={isLoading}
            emptyMessage="Nenhuma nota fiscal encontrada"
            paginated
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={setCurrentPage}
            onPageSizeChange={(size) => { setPageSize(size); setCurrentPage(1); }}
            sortState={sortState}
            onSort={(col, dir) => setSortState({ column: col, direction: dir })}
            mobileBreakpoint={1024}
          />
        </CardContent>
      </Card>

      <VoidNumberRangeModal
        open={voidModalOpen}
        onOpenChange={setVoidModalOpen}
        onSuccess={() => { setVoidModalOpen(false); loadInvoices(); }}
      />
    </PageContainer>
  );
};

export default NfeListPage;
