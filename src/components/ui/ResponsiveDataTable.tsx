import { type ReactNode, useMemo } from 'react';
import { ArrowUpDown, ArrowUp, ArrowDown, Loader2 } from 'lucide-react';
import { cn } from '@/utils';
import { useIsMobile } from '@/hooks';
import { Pagination } from './Pagination';

/**
 * Direção de ordenação.
 */
export type SortDirection = 'asc' | 'desc' | null;

/**
 * Estado de ordenação.
 */
export interface SortState {
  /** Coluna atualmente ordenada */
  column: string | null;
  /** Direção da ordenação */
  direction: SortDirection;
}

/**
 * Definição de coluna da tabela.
 */
export interface ColumnDef<T> {
  /** Identificador único da coluna */
  id: string;
  /** Cabeçalho da coluna */
  header: string | ReactNode;
  /** Função para acessar o valor da célula */
  accessor: keyof T | ((row: T) => ReactNode);
  /** Se a coluna é ordenável */
  sortable?: boolean;
  /** Largura da coluna */
  width?: string;
  /** Alinhamento do conteúdo */
  align?: 'left' | 'center' | 'right';
  /** Renderizador customizado da célula */
  cell?: (row: T, index: number) => ReactNode;
  /** Classes CSS adicionais para a célula */
  className?: string;
  /** Se deve ser exibido no card mobile (padrão: true) */
  showOnMobile?: boolean;
  /** Se é o campo principal do card (título) */
  isPrimary?: boolean;
  /** Se é o campo secundário do card (subtítulo) */
  isSecondary?: boolean;
}

/**
 * Props do componente ResponsiveDataTable.
 */
export interface ResponsiveDataTableProps<T> {
  /** Dados a serem exibidos */
  data: T[];
  /** Definição das colunas */
  columns: ColumnDef<T>[];
  /** Chave única para cada linha */
  keyExtractor: (row: T, index: number) => string;
  /** Se está carregando dados */
  isLoading?: boolean;
  /** Mensagem quando não há dados */
  emptyMessage?: string;
  /** Componente customizado para estado vazio */
  emptyComponent?: ReactNode;
  /** Se deve mostrar paginação */
  paginated?: boolean;
  /** Página atual (1-based) */
  currentPage?: number;
  /** Total de páginas */
  totalPages?: number;
  /** Total de itens */
  totalItems?: number;
  /** Itens por página */
  pageSize?: number;
  /** Callback ao mudar de página */
  onPageChange?: (page: number) => void;
  /** Callback ao mudar tamanho da página */
  onPageSizeChange?: (size: number) => void;
  /** Estado de ordenação */
  sortState?: SortState;
  /** Callback ao ordenar */
  onSort?: (column: string, direction: SortDirection) => void;
  /** Callback ao clicar em uma linha/card */
  onRowClick?: (row: T, index: number) => void;
  /** Função para determinar se uma linha está selecionada */
  isRowSelected?: (row: T) => boolean;
  /** Breakpoint para alternar entre tabela e cards (padrão: 768) */
  mobileBreakpoint?: number;
  /** Renderizador customizado para o card mobile */
  renderMobileCard?: (row: T, index: number) => ReactNode;
  /** Classes CSS adicionais */
  className?: string;
}

/**
 * Componente de tabela de dados responsivo.
 * Em desktop, exibe como tabela tradicional.
 * Em mobile, exibe como cards.
 * @param props - Propriedades do componente
 * @returns Componente React da tabela responsiva
 */
export function ResponsiveDataTable<T>({
  data,
  columns,
  keyExtractor,
  isLoading = false,
  emptyMessage = 'Nenhum registro encontrado',
  emptyComponent,
  paginated = false,
  currentPage = 1,
  totalPages = 1,
  totalItems = 0,
  pageSize = 10,
  onPageChange,
  onPageSizeChange,
  sortState,
  onSort,
  onRowClick,
  isRowSelected,
  mobileBreakpoint = 768,
  renderMobileCard,
  className,
}: ResponsiveDataTableProps<T>): ReactNode {
  const isMobile = useIsMobile(mobileBreakpoint);

  /**
   * Filtra colunas visíveis no mobile.
   */
  const mobileColumns = useMemo(() => {
    return columns.filter((col) => col.showOnMobile !== false);
  }, [columns]);

  /**
   * Obtém a coluna primária (título do card).
   */
  const primaryColumn = useMemo(() => {
    return columns.find((col) => col.isPrimary) || columns[0];
  }, [columns]);

  /**
   * Obtém a coluna secundária (subtítulo do card).
   */
  const secondaryColumn = useMemo(() => {
    return columns.find((col) => col.isSecondary);
  }, [columns]);

  /**
   * Obtém o valor de uma célula.
   */
  const getCellValue = (row: T, column: ColumnDef<T>, index: number): ReactNode => {
    if (column.cell) {
      return column.cell(row, index);
    }

    if (typeof column.accessor === 'function') {
      return column.accessor(row);
    }

    const value = row[column.accessor];
    return value as ReactNode;
  };

  /**
   * Manipula clique no cabeçalho para ordenação.
   */
  const handleSort = (column: ColumnDef<T>): void => {
    if (!column.sortable || !onSort) return;

    let newDirection: SortDirection = 'asc';

    if (sortState?.column === column.id) {
      if (sortState.direction === 'asc') {
        newDirection = 'desc';
      } else if (sortState.direction === 'desc') {
        newDirection = null;
      }
    }

    onSort(column.id, newDirection);
  };

  /**
   * Renderiza o ícone de ordenação.
   */
  const renderSortIcon = (column: ColumnDef<T>): ReactNode => {
    if (!column.sortable) return null;

    if (sortState?.column === column.id) {
      if (sortState.direction === 'asc') {
        return <ArrowUp className="w-4 h-4" />;
      }
      if (sortState.direction === 'desc') {
        return <ArrowDown className="w-4 h-4" />;
      }
    }

    return <ArrowUpDown className="w-4 h-4 opacity-50" />;
  };

  /**
   * Renderiza o estado de carregamento para tabela.
   */
  const renderTableLoading = (): ReactNode => (
    <tr>
      <td colSpan={columns.length} className="data-table-loading">
        <div className="flex items-center justify-center gap-2">
          <Loader2 className="w-5 h-5 animate-spin text-primary" />
          <span>Carregando...</span>
        </div>
      </td>
    </tr>
  );

  /**
   * Renderiza o estado de carregamento para cards.
   */
  const renderCardsLoading = (): ReactNode => (
    <div className="responsive-table-loading">
      <Loader2 className="w-6 h-6 animate-spin text-primary" />
      <span className="text-muted-foreground">Carregando...</span>
    </div>
  );

  /**
   * Renderiza o estado vazio para tabela.
   */
  const renderTableEmpty = (): ReactNode => (
    <tr>
      <td colSpan={columns.length} className="data-table-empty">
        {emptyComponent || (
          <div className="text-center py-8 text-muted-foreground">
            {emptyMessage}
          </div>
        )}
      </td>
    </tr>
  );

  /**
   * Renderiza o estado vazio para cards.
   */
  const renderCardsEmpty = (): ReactNode => (
    <div className="responsive-table-empty">
      {emptyComponent || (
        <div className="text-center py-8 text-muted-foreground">
          {emptyMessage}
        </div>
      )}
    </div>
  );

  /**
   * Renderiza a visualização em tabela (desktop).
   */
  const renderTable = (): ReactNode => (
    <div className="data-table-wrapper">
      <table className="data-table">
        <thead className="data-table-head">
          <tr>
            {columns.map((column) => (
              <th
                key={column.id}
                className={cn(
                  'data-table-th',
                  column.sortable && 'data-table-th-sortable',
                  column.align && `text-${column.align}`,
                  column.className
                )}
                style={{ width: column.width }}
                onClick={() => handleSort(column)}
              >
                <div className="data-table-th-content">
                  <span>{column.header}</span>
                  {renderSortIcon(column)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="data-table-body">
          {isLoading ? (
            renderTableLoading()
          ) : data.length === 0 ? (
            renderTableEmpty()
          ) : (
            data.map((row, index) => (
              <tr
                key={keyExtractor(row, index)}
                className={cn(
                  'data-table-row',
                  onRowClick && 'data-table-row-clickable',
                  isRowSelected?.(row) && 'data-table-row-selected'
                )}
                onClick={() => onRowClick?.(row, index)}
              >
                {columns.map((column) => (
                  <td
                    key={column.id}
                    className={cn(
                      'data-table-td',
                      column.align && `text-${column.align}`,
                      column.className
                    )}
                  >
                    {getCellValue(row, column, index)}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );

  /**
   * Renderiza um card individual (mobile).
   */
  const renderCard = (row: T, index: number): ReactNode => {
    // Se há um renderizador customizado, usa ele
    if (renderMobileCard) {
      return renderMobileCard(row, index);
    }

    // Filtra colunas para o card (exclui primary, secondary e ações)
    const cardFields = mobileColumns.filter(
      (col) => !col.isPrimary && !col.isSecondary && col.id !== 'actions'
    );

    // Pega a coluna de ações se existir
    const actionsColumn = columns.find((col) => col.id === 'actions');

    return (
      <div
        key={keyExtractor(row, index)}
        className={cn(
          'responsive-table-card',
          onRowClick && 'responsive-table-card-clickable',
          isRowSelected?.(row) && 'responsive-table-card-selected'
        )}
        onClick={() => onRowClick?.(row, index)}
      >
        {/* Header do card com título e ações */}
        <div className="responsive-table-card-header">
          <div className="responsive-table-card-title-wrapper">
            {/* Título (coluna primária) */}
            <div className="responsive-table-card-title">
              {getCellValue(row, primaryColumn, index)}
            </div>
            {/* Subtítulo (coluna secundária) */}
            {secondaryColumn && (
              <div className="responsive-table-card-subtitle">
                {getCellValue(row, secondaryColumn, index)}
              </div>
            )}
          </div>
          {/* Ações */}
          {actionsColumn && (
            <div className="responsive-table-card-actions">
              {getCellValue(row, actionsColumn, index)}
            </div>
          )}
        </div>

        {/* Campos do card */}
        {cardFields.length > 0 && (
          <div className="responsive-table-card-body">
            {cardFields.map((column) => (
              <div key={column.id} className="responsive-table-card-field">
                <span className="responsive-table-card-label">
                  {column.header}
                </span>
                <span className="responsive-table-card-value">
                  {getCellValue(row, column, index)}
                </span>
              </div>
            ))}
          </div>
        )}
      </div>
    );
  };

  /**
   * Renderiza a visualização em cards (mobile).
   */
  const renderCards = (): ReactNode => (
    <div className="responsive-table-cards">
      {isLoading ? (
        renderCardsLoading()
      ) : data.length === 0 ? (
        renderCardsEmpty()
      ) : (
        data.map((row, index) => renderCard(row, index))
      )}
    </div>
  );

  return (
    <div className={cn('responsive-table-container', className)}>
      {/* Renderiza tabela ou cards baseado no viewport */}
      {isMobile ? renderCards() : renderTable()}

      {/* Paginação */}
      {paginated && !isLoading && data.length > 0 && (
        <Pagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={totalItems}
          pageSize={pageSize}
          onPageChange={onPageChange || (() => {})}
          onPageSizeChange={onPageSizeChange}
          className="mt-4"
        />
      )}
    </div>
  );
}

export default ResponsiveDataTable;
