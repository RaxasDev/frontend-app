import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Edit, Settings, Package } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Button, Card, CardContent, CardHeader, CardTitle, Badge } from '@/components/ui';
import { productsService } from '@/services/products';
import { ProductTypeLabels } from '@/types/product/enums';
import { EntityStatus } from '@/types';
import type { ProductDetail } from '@/types';
import { ROUTES } from '@/config/routes';
import { formatDate, maskCurrency, maskNCM, toTitleCase } from '@/utils';
import { MERCHANDISE_ORIGIN_OPTIONS } from './constants';

/**
 * Página de visualização de produto (Portal do Cliente).
 */
const ProductViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [product, setProduct] = useState<ProductDetail | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  const loadProduct = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await productsService.getProductById(id);
      setProduct(data);
    } catch {
      navigate(ROUTES.PRODUCTS);
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadProduct();
  }, [loadProduct]);

  if (isLoading || !product) {
    return (
      <PageContainer title="Carregando...">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </PageContainer>
    );
  }

  const originLabel = MERCHANDISE_ORIGIN_OPTIONS.find(o => o.value === String(product.merchandiseOrigin))?.label ?? String(product.merchandiseOrigin);
  const fc = product.fiscalConfig;

  return (
    <PageContainer
      title={toTitleCase(product.description)}
      description={`Código: ${product.code}`}
      actions={
        <div className="flex gap-2">
          <Button variant="outline" onClick={() => navigate(ROUTES.PRODUCTS)}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
          <Button onClick={() => navigate(`${ROUTES.PRODUCTS}/edit/${id}`)}>
            <Edit className="w-4 h-4 mr-2" />
            Editar
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Dados Gerais */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Package className="w-5 h-5" /> Dados Gerais
            </CardTitle>
          </CardHeader>
          <CardContent>
            <dl className="space-y-3">
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Código</dt>
                <dd className="font-medium">{product.code}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Descrição</dt>
                <dd className="font-medium text-right max-w-[60%]">{toTitleCase(product.description)}</dd>
              </div>
              {product.shortDescription && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Descrição Resumida</dt>
                  <dd className="font-medium text-right max-w-[60%]">{toTitleCase(product.shortDescription)}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Tipo</dt>
                <dd className="font-medium">{ProductTypeLabels[product.productType] ?? 'Outros'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">NCM</dt>
                <dd className="font-medium">{maskNCM(product.ncmCode)}</dd>
              </div>
              {product.cestCode && (
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">CEST</dt>
                  <dd className="font-medium">{product.cestCode}</dd>
                </div>
              )}
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Unidade</dt>
                <dd className="font-medium">{product.unitOfMeasure}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Origem</dt>
                <dd className="font-medium text-right max-w-[60%]">{originLabel}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Preço Venda</dt>
                <dd className="font-medium">{product.salePrice != null ? maskCurrency(product.salePrice) : '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Preço Custo</dt>
                <dd className="font-medium">{product.costPrice != null ? maskCurrency(product.costPrice) : '-'}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Status</dt>
                <dd><Badge variant={product.status === EntityStatus.Active ? 'success' : 'danger'}>{product.status === EntityStatus.Active ? 'Ativo' : 'Inativo'}</Badge></dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-muted-foreground">Criado em</dt>
                <dd className="font-medium">{formatDate(product.created)}</dd>
              </div>
            </dl>
          </CardContent>
        </Card>

        {/* Configuração Fiscal */}
        <Card>
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Settings className="w-5 h-5" /> Configuração Fiscal
            </CardTitle>
          </CardHeader>
          <CardContent>
            {fc ? (
              <dl className="space-y-3">
                {fc.internalSaleCfop && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">CFOP Interna</dt>
                    <dd className="font-medium">{fc.internalSaleCfop}</dd>
                  </div>
                )}
                {fc.interstateSaleCfop && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">CFOP Interestadual</dt>
                    <dd className="font-medium">{fc.interstateSaleCfop}</dd>
                  </div>
                )}
                {fc.icmsCst && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">ICMS CST</dt>
                    <dd className="font-medium">{fc.icmsCst}</dd>
                  </div>
                )}
                {fc.icmsCsosn && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">ICMS CSOSN</dt>
                    <dd className="font-medium">{fc.icmsCsosn}</dd>
                  </div>
                )}
                {fc.icmsRate != null && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">ICMS Alíquota</dt>
                    <dd className="font-medium">{fc.icmsRate}%</dd>
                  </div>
                )}
                {fc.ipiCst && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">IPI CST</dt>
                    <dd className="font-medium">{fc.ipiCst}</dd>
                  </div>
                )}
                {fc.ipiRate != null && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">IPI Alíquota</dt>
                    <dd className="font-medium">{fc.ipiRate}%</dd>
                  </div>
                )}
                {fc.pisCst && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">PIS CST</dt>
                    <dd className="font-medium">{fc.pisCst}</dd>
                  </div>
                )}
                {fc.pisRate != null && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">PIS Alíquota</dt>
                    <dd className="font-medium">{fc.pisRate}%</dd>
                  </div>
                )}
                {fc.cofinsCst && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">COFINS CST</dt>
                    <dd className="font-medium">{fc.cofinsCst}</dd>
                  </div>
                )}
                {fc.cofinsRate != null && (
                  <div className="flex justify-between">
                    <dt className="text-muted-foreground">COFINS Alíquota</dt>
                    <dd className="font-medium">{fc.cofinsRate}%</dd>
                  </div>
                )}
                <div className="flex justify-between">
                  <dt className="text-muted-foreground">Isento de Impostos</dt>
                  <dd className="font-medium">{fc.isTaxExempt ? 'Sim' : 'Não'}</dd>
                </div>
              </dl>
            ) : (
              <div className="text-center py-8 text-muted-foreground">
                <Settings className="w-8 h-8 mx-auto mb-2 opacity-50" />
                <p>Configuração fiscal não definida.</p>
                <Button
                  variant="outline"
                  className="mt-4"
                  onClick={() => navigate(`${ROUTES.PRODUCTS}/edit/${id}`)}
                >
                  Configurar agora
                </Button>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </PageContainer>
  );
};

export default ProductViewPage;
