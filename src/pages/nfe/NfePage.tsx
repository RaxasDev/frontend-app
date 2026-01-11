import { Construction } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Card, CardContent } from '@/components/ui';

/**
 * Página de emissão de NF-e.
 * Atualmente em desenvolvimento.
 */
const NfePage: React.FC = () => {
  return (
    <PageContainer
      title="Emitir NF-e"
      description="Emita notas fiscais eletrônicas"
    >
      <Card>
        <CardContent className="p-8">
          <div className="flex flex-col items-center justify-center text-center py-12">
            <Construction className="w-16 h-16 text-muted-foreground mb-4" />
            <h2 className="text-xl font-semibold mb-2">Em Desenvolvimento</h2>
            <p className="text-muted-foreground max-w-md">
              Esta funcionalidade estará disponível em breve. Estamos trabalhando para
              trazer a melhor experiência de emissão de notas fiscais para você.
            </p>
          </div>
        </CardContent>
      </Card>
    </PageContainer>
  );
};

export default NfePage;
