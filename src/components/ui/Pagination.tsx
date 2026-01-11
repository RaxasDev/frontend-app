import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from 'lucide-react';
import { cn } from '@/utils';
import { Button } from '@/components/ui';

/**
 * Props do componente Pagination.
 */
export interface PaginationProps {
  /** Página atual (1-based) */
  currentPage: number;
  /** Total de páginas */
  totalPages: number;
  /** Total de itens */
  totalItems: number;
  /** Itens por página */
  pageSize: number;
  /** Callback ao mudar de página */
  onPageChange: (page: number) => void;
  /** Callback ao mudar tamanho da página */
  onPageSizeChange?: (size: number) => void;
  /** Opções de tamanho de página */
  pageSizeOptions?: number[];
  /** Se está carregando */
  isLoading?: boolean;
  /** Classes CSS adicionais */
  className?: string;
  /** Exibir números de página clicáveis */
  showPageNumbers?: boolean;
  /** Número máximo de páginas visíveis */
  maxVisiblePages?: number;
  /** Modo compacto (menos informações) */
  compact?: boolean;
}

/**
 * Calcula quais números de página devem ser exibidos.
 * @param currentPage - Página atual
 * @param totalPages - Total de páginas
 * @param maxVisible - Número máximo de páginas visíveis
 * @returns Array com números de página ou null para ellipsis
 */
const getPageNumbers = (
  currentPage: number,
  totalPages: number,
  maxVisible: number
): (number | null)[] => {
  if (totalPages <= maxVisible) {
    return Array.from({ length: totalPages }, (_, i) => i + 1);
  }

  const pages: (number | null)[] = [];
  const sidePages = Math.floor((maxVisible - 3) / 2);

  // Sempre mostra a primeira página
  pages.push(1);

  if (currentPage <= sidePages + 2) {
    // Estamos próximos do início
    for (let i = 2; i <= Math.min(maxVisible - 1, totalPages - 1); i++) {
      pages.push(i);
    }
    if (totalPages > maxVisible) {
      pages.push(null); // ellipsis
    }
  } else if (currentPage >= totalPages - sidePages - 1) {
    // Estamos próximos do fim
    pages.push(null); // ellipsis
    for (let i = Math.max(2, totalPages - maxVisible + 2); i < totalPages; i++) {
      pages.push(i);
    }
  } else {
    // Estamos no meio
    pages.push(null); // ellipsis antes
    for (let i = currentPage - sidePages; i <= currentPage + sidePages; i++) {
      pages.push(i);
    }
    pages.push(null); // ellipsis depois
  }

  // Sempre mostra a última página
  if (totalPages > 1) {
    pages.push(totalPages);
  }

  return pages;
};

/**
 * Componente de paginação reutilizável.
 * Suporta navegação entre páginas e alteração do tamanho da página.
 * @param props - Propriedades do componente
 * @returns Componente React de paginação
 */
export const Pagination: React.FC<PaginationProps> = ({
  currentPage,
  totalPages,
  totalItems,
  pageSize,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [10, 25, 50, 100],
  isLoading = false,
  className,
  showPageNumbers = false,
  maxVisiblePages = 7,
  compact = false,
}) => {
  const startItem = (currentPage - 1) * pageSize + 1;
  const endItem = Math.min(currentPage * pageSize, totalItems);
  const pageNumbers = showPageNumbers ? getPageNumbers(currentPage, totalPages, maxVisiblePages) : [];

  /**
   * Navega para a primeira página.
   */
  const goToFirst = (): void => {
    if (currentPage > 1) {
      onPageChange(1);
    }
  };

  /**
   * Navega para a página anterior.
   */
  const goToPrevious = (): void => {
    if (currentPage > 1) {
      onPageChange(currentPage - 1);
    }
  };

  /**
   * Navega para a próxima página.
   */
  const goToNext = (): void => {
    if (currentPage < totalPages) {
      onPageChange(currentPage + 1);
    }
  };

  /**
   * Navega para a última página.
   */
  const goToLast = (): void => {
    if (currentPage < totalPages) {
      onPageChange(totalPages);
    }
  };

  /**
   * Manipula mudança no tamanho da página.
   */
  const handlePageSizeChange = (e: React.ChangeEvent<HTMLSelectElement>): void => {
    const newSize = Number(e.target.value);
    onPageSizeChange?.(newSize);
    // Volta para a primeira página ao mudar o tamanho
    onPageChange(1);
  };

  if (totalItems === 0) {
    return null;
  }

  return (
    <div className={cn('pagination', className)}>
      {/* Info de itens */}
      <div className="pagination-info">
        <span className="text-sm text-muted-foreground">
          {compact ? (
            <>
              Página <span className="font-medium text-foreground">{currentPage}</span>
              {' de '}
              <span className="font-medium text-foreground">{totalPages}</span>
              {' '}
              <span className="text-xs">({totalItems} itens)</span>
            </>
          ) : (
            <>
              Exibindo{' '}
              <span className="font-medium text-foreground">{startItem}</span>
              {' - '}
              <span className="font-medium text-foreground">{endItem}</span>
              {' de '}
              <span className="font-medium text-foreground">{totalItems}</span>
              {' itens'}
            </>
          )}
        </span>
      </div>

      {/* Controles */}
      <div className="pagination-controls">
        {/* Seletor de tamanho */}
        {onPageSizeChange && !compact && (
          <div className="pagination-size">
            <label htmlFor="pageSize" className="text-sm text-muted-foreground">
              Por página:
            </label>
            <select
              id="pageSize"
              value={pageSize}
              onChange={handlePageSizeChange}
              disabled={isLoading}
              className="pagination-select"
            >
              {pageSizeOptions.map((size) => (
                <option key={size} value={size}>
                  {size}
                </option>
              ))}
            </select>
          </div>
        )}

        {/* Navegação */}
        <div className="pagination-nav">
          {!compact && (
            <Button
              variant="ghost"
              size="icon"
              onClick={goToFirst}
              disabled={currentPage === 1 || isLoading}
              aria-label="Primeira página"
              className="pagination-button"
            >
              <ChevronsLeft className="w-4 h-4" />
            </Button>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={goToPrevious}
            disabled={currentPage === 1 || isLoading}
            aria-label="Página anterior"
            className="pagination-button"
          >
            <ChevronLeft className="w-4 h-4" />
          </Button>

          {/* Números de página */}
          {showPageNumbers ? (
            <div className="pagination-numbers">
              {pageNumbers.map((page, index) =>
                page === null ? (
                  <span key={`ellipsis-${index}`} className="pagination-ellipsis">
                    ...
                  </span>
                ) : (
                  <Button
                    key={page}
                    variant={page === currentPage ? 'default' : 'ghost'}
                    size="icon"
                    onClick={() => onPageChange(page)}
                    disabled={isLoading}
                    aria-label={`Página ${page}`}
                    aria-current={page === currentPage ? 'page' : undefined}
                    className={cn(
                      'pagination-number',
                      page === currentPage && 'pagination-number-active'
                    )}
                  >
                    {page}
                  </Button>
                )
              )}
            </div>
          ) : (
            <span className="pagination-current">
              {currentPage} / {totalPages}
            </span>
          )}

          <Button
            variant="ghost"
            size="icon"
            onClick={goToNext}
            disabled={currentPage === totalPages || isLoading}
            aria-label="Próxima página"
            className="pagination-button"
          >
            <ChevronRight className="w-4 h-4" />
          </Button>

          {!compact && (
            <Button
              variant="ghost"
              size="icon"
              onClick={goToLast}
              disabled={currentPage === totalPages || isLoading}
              aria-label="Última página"
              className="pagination-button"
            >
              <ChevronsRight className="w-4 h-4" />
            </Button>
          )}
        </div>
      </div>
    </div>
  );
};

export default Pagination;
