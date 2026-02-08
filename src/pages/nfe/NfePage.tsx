import { Construction, ShieldX } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Card, CardContent } from '@/components/ui';
import { useMyLicenses } from '@/hooks';

/** Valor numérico do LicenseTypeEnum.NfeEmitter no backend */
const NFE_EMITTER_LICENSE = 1;

/**
 * Página de emissão de NF-e.
 * Exibe tela de desenvolvimento se o customer possui licença NfeEmitter,
 * ou mensagem de módulo não contratado caso contrário.
 */
const NfePage: React.FC = () => {
  const { activeLicenses } = useMyLicenses();
  const hasNfeLicense = activeLicenses.includes(NFE_EMITTER_LICENSE);

  return (
    <PageContainer
      title="Emitir NF-e"
      description="Emita notas fiscais eletrônicas"
    >
      <Card>
        <CardContent className="p-8">
          {hasNfeLicense ? (
            <div className="flex flex-col items-center justify-center text-center py-12">
              <Construction className="w-16 h-16 text-muted-foreground mb-4" />
              <h2 className="text-xl font-semibold mb-2">Em Desenvolvimento</h2>
              <p className="text-muted-foreground max-w-md">
                Esta funcionalidade estará disponível em breve. Estamos trabalhando para
                trazer a melhor experiência de emissão de notas fiscais para você.
              </p>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center text-center py-12">
              <ShieldX className="w-16 h-16 text-destructive/60 mb-4" />
              <h2 className="text-xl font-semibold mb-2">Módulo não contratado</h2>
              <p className="text-muted-foreground max-w-md">
                O módulo de emissão de NF-e não está incluído no seu plano atual.
                Entre em contato com o administrador para contratar esta funcionalidade.
              </p>
            </div>
          )}
        </CardContent>
      </Card>
    </PageContainer>
  );
};

export default NfePage;
