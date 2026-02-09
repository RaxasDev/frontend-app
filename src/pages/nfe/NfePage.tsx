import { ShieldX } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Card, CardContent } from '@/components/ui';
import { useMyLicenses } from '@/hooks';
import NfeListPage from './NfeListPage';

/** Valor numérico do LicenseTypeEnum.NfeEmitter no backend */
const NFE_EMITTER_LICENSE = 1;

/**
 * Página de NF-e com verificação de licença.
 * Exibe a listagem se o customer possui licença NfeEmitter,
 * ou mensagem de módulo não contratado caso contrário.
 */
const NfePage: React.FC = () => {
  const { activeLicenses, isLoading } = useMyLicenses();
  const hasNfeLicense = activeLicenses.includes(NFE_EMITTER_LICENSE);

  if (isLoading) {
    return (
      <PageContainer title="Carregando...">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </PageContainer>
    );
  }

  if (!hasNfeLicense) {
    return (
      <PageContainer
        title="Emitir NF-e"
        description="Emita notas fiscais eletrônicas"
      >
        <Card>
          <CardContent className="p-8">
            <div className="flex flex-col items-center justify-center text-center py-12">
              <ShieldX className="w-16 h-16 text-destructive/60 mb-4" />
              <h2 className="text-xl font-semibold mb-2">Módulo não contratado</h2>
              <p className="text-muted-foreground max-w-md">
                O módulo de emissão de NF-e não está incluído no seu plano atual.
                Entre em contato com o administrador para contratar esta funcionalidade.
              </p>
            </div>
          </CardContent>
        </Card>
      </PageContainer>
    );
  }

  return <NfeListPage />;
};

export default NfePage;
