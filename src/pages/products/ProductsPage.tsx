import { useState, useCallback, useMemo, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Plus, Search, Edit, Trash2, Eye, RefreshCw, AlertTriangle, Package, Settings } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import {
  Button,
  Input,
  ResponsiveDataTable,
  Badge,
  Card,
  CardContent,
  ConfirmationModal,
  type SortState,
  type ColumnDef,
} from '@/components/ui';
import { useDebounce } from '@/hooks';
import { productsService } from '@/services/products';
import { ProductTypeLabels } from '@/types/product/enums';
import type { Product } from '@/types';
import { ROUTES } from '@/config/routes';
import { formatDate, maskCurrency, maskNCM } from '@/utils';
import { DEFAULT_PAGE_SIZE } from '@/constants/pagination';
import { productActiveConfig } from './constants';

/**
 * Página de listagem de produtos (Portal do Cliente).
 */
const ProductsPage: React.FC = () => {
  const navigate = useNavigate();
  const [searchTerm, setSearchTerm] = useState('');
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(DEFAULT_PAGE_SIZE);
  const [sortState, setSortState] = useState<SortState>({ column: null, direction: null });
  const [isLoading, setIsLoading] = useState(false);
  const [products, setProducts] = useState<Product[]>([]);
  const [totalItems, setTotalItems] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const [deleteModal, setDeleteModal] = useState<{ isOpen: boolean; productId: string | null }>({
    isOpen: false,
    productId: null,
  });
  const [isDeleting, setIsDeleting] = useState(false);

  const debouncedSearchTerm = useDebounce(searchTerm);

  /**
   * Carrega os produtos da API.
   */
  const loadProducts = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      const result = await productsService.getProducts({
        pageNumber: currentPage,
        pageSize,
        search: debouncedSearchTerm || undefined,
      });

      setProducts(result.items);
      setTotalItems(result.totalItems);
    } catch {
      setError('Erro ao carregar produtos. Tente novamente.');
    } finally {
      setIsLoading(false);
    }
  }, [currentPage, pageSize, debouncedSearchTerm]);

  useEffect(() => {
    loadProducts();
  }, [loadProducts]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearchTerm]);

  /**
   * Ordena os produtos localmente.
   */
  const sortedProducts = useMemo(() => {
    if (!sortState.column || !sortState.direction) return products;

    return [...products].sort((a, b) => {
      const aValue = a[sortState.column as keyof Product];
      const bValue = b[sortState.column as keyof Product];

      if (aValue === bValue) return 0;
      if (aValue === null || aValue === undefined) return 1;
      if (bValue === null || bValue === undefined) return -1;

      const comparison = aValue < bValue ? -1 : 1;
      return sortState.direction === 'asc' ? comparison : -comparison;
    });
  }, [products, sortState]);

  const totalPages = Math.ceil(totalItems / pageSize);

  const handleSort = useCallback((column: string, direction: SortState['direction']) => {
    setSortState({ column, direction });
  }, []);

  const handlePageChange = useCallback((page: number) => {
    setCurrentPage(page);
  }, []);

  const handlePageSizeChange = useCallback((size: number) => {
    setPageSize(size);
    setCurrentPage(1);
  }, []);

  const handleView = useCallback((id: string) => {
    navigate(`${ROUTES.PRODUCTS}/view/${id}`);
  }, [navigate]);

  const handleEdit = useCallback((id: string) => {
    navigate(`${ROUTES.PRODUCTS}/edit/${id}`);
  }, [navigate]);

  const handleDeleteClick = useCallback((id: string) => {
    setDeleteModal({ isOpen: true, productId: id });
  }, []);

  const handleDeleteCancel = useCallback(() => {
    setDeleteModal({ isOpen: false, productId: null });
  }, []);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteModal.productId) return;

    setIsDeleting(true);
    try {
      await productsService.deleteProduct(deleteModal.productId);
      setDeleteModal({ isOpen: false, productId: null });
      loadProducts();
    } catch {
    } finally {
      setIsDeleting(false);
    }
  }, [deleteModal.productId, loadProducts]);

  const handleCreate = useCallback(() => {
    navigate(`${ROUTES.PRODUCTS}/create`);
  }, [navigate]);

  /**
   * Definição das colunas da tabela.
   */
  const columns: ColumnDef<Product>[] = useMemo(
    () => [
      {
        id: 'code',
        header: 'Produto',
        accessor: 'code',
        sortable: true,
        isPrimary: true,
        cell: (product) => (
          <div className="flex items-center gap-3 min-w-0">
            <div className="p-2 rounded-lg bg-primary/10 flex-shrink-0">
              <Package className="w-4 h-4 text-primary" />
            </div>
            <div className="flex flex-col min-w-0 overflow-hidden">
              <span className="font-medium truncate max-w-[200px] lg:max-w-[300px]">{product.description}</span>
              <span className="text-xs text-muted-foreground truncate">
                Cód: {product.code} | NCM: {maskNCM(product.ncmCode)}
              </span>
            </div>
          </div>
        ),
      },
      {
        id: 'productType',
        header: 'Tipo',
        accessor: (product) => ProductTypeLabels[product.productType] ?? 'Outros',
        sortable: true,
      },
      {
        id: 'unitOfMeasure',
        header: 'Unidade',
        accessor: 'unitOfMeasure',
      },
      {
        id: 'salePrice',
        header: 'Preço Venda',
        accessor: 'salePrice',
        sortable: true,
        cell: (product) => (
          <span>{product.salePrice != null ? maskCurrency(product.salePrice) : '-'}</span>
        ),
      },
      {
        id: 'hasFiscalConfig',
        header: 'Fiscal',
        accessor: 'hasFiscalConfig',
        cell: (product) => (
          <div className="flex items-center gap-1">
            <Settings className={`w-4 h-4 ${product.hasFiscalConfig ? 'text-emerald-500' : 'text-muted-foreground'}`} />
            <span className="text-sm">{product.hasFiscalConfig ? 'Configurado' : 'Pendente'}</span>
          </div>
        ),
      },
      {
        id: 'active',
        header: 'Status',
        accessor: 'active',
        sortable: true,
        cell: (product) => {
          const config = productActiveConfig[String(product.active) as 'true' | 'false'];
          return <Badge variant={config.variant}>{config.label}</Badge>;
        },
      },
      {
        id: 'created',
        header: 'Criado em',
        accessor: (product) => formatDate(product.created),
        sortable: true,
      },
      {
        id: 'actions',
        header: '',
        accessor: () => null,
        width: '100px',
        align: 'center',
        showOnMobile: true,
        cell: (product) => (
          <div className="flex items-center justify-center gap-1">
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Visualizar" onClick={() => handleView(product.id)}>
              <Eye className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8" title="Editar" onClick={() => handleEdit(product.id)}>
              <Edit className="w-4 h-4" />
            </Button>
            <Button variant="ghost" size="icon" className="h-8 w-8 text-destructive hover:text-destructive" title="Excluir" onClick={() => handleDeleteClick(product.id)}>
              <Trash2 className="w-4 h-4" />
            </Button>
          </div>
        ),
      },
    ],
    [handleView, handleEdit, handleDeleteClick]
  );

  return (
    <PageContainer
      title="Produtos"
      description="Gerencie o catálogo de produtos"
      actions={
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadProducts} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline ml-2">Atualizar</span>
          </Button>
          <Button onClick={handleCreate}>
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">Novo Produto</span>
          </Button>
        </div>
      }
    >
      <Card>
        <CardContent>
          <div className="flex flex-col sm:flex-row p-3 gap-3 flex-shrink-0 border-b border-border">
            <div className="flex-1">
              <Input
                placeholder="Buscar por código, descrição ou NCM..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                leftIcon={<Search className="w-4 h-4" />}
                className="max-w-sm"
              />
            </div>
          </div>

          {error && (
            <div className="flex items-center gap-2 p-3 flex-shrink-0 bg-destructive/10 text-destructive border-b border-border">
              <AlertTriangle className="w-4 h-4" />
              <span className="text-sm">{error}</span>
            </div>
          )}

          <ResponsiveDataTable
            data={sortedProducts}
            columns={columns}
            keyExtractor={(product) => product.id}
            isLoading={isLoading}
            emptyMessage="Nenhum produto encontrado"
            paginated
            currentPage={currentPage}
            totalPages={totalPages}
            totalItems={totalItems}
            pageSize={pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
            sortState={sortState}
            onSort={handleSort}
            mobileBreakpoint={1024}
          />
        </CardContent>
      </Card>

      <ConfirmationModal
        isOpen={deleteModal.isOpen}
        onClose={handleDeleteCancel}
        onConfirm={handleDeleteConfirm}
        title="Excluir Produto"
        description="Tem certeza que deseja excluir este produto? Esta ação não pode ser desfeita."
        confirmText="Excluir"
        cancelText="Cancelar"
        variant="danger"
        isLoading={isDeleting}
      />
    </PageContainer>
  );
};

export default ProductsPage;
