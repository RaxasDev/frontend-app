import { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ArrowLeft, Ban, FileEdit, AlertTriangle } from 'lucide-react';
import { PageContainer } from '@/components/layout';
import { Button, Badge, Card, CardContent, CardHeader, CardTitle } from '@/components/ui';
import { invoicesService } from '@/services/invoices';
import { InvoiceStatusEnum } from '@/types/invoice/enums';
import { InvoiceOperationTypeLabels, InvoicePurposeLabels, FreightModeLabels } from '@/types/invoice/enums';
import type { InvoiceDetail } from '@/types';
import { ROUTES } from '@/config/routes';
import { formatDate, maskCurrency, formatCPF, formatCNPJ, onlyNumbers } from '@/utils';
import { invoiceStatusConfig } from './constants';
import type { InvoiceDetailTab } from './types';
import CancelInvoiceModal from './components/CancelInvoiceModal';
import CorrectionLetterModal from './components/CorrectionLetterModal';
import InvoiceItemsTable from './components/InvoiceItemsTable';
import InvoiceTimeline from './components/InvoiceTimeline';
import InvoiceFiles from './components/InvoiceFiles';

/**
 * Página de detalhes de uma NF-e (Portal do Cliente).
 */
const NfeViewPage: React.FC = () => {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [isLoading, setIsLoading] = useState(true);
  const [invoice, setInvoice] = useState<InvoiceDetail | null>(null);
  const [activeTab, setActiveTab] = useState<InvoiceDetailTab>('items');
  const [cancelModalOpen, setCancelModalOpen] = useState(false);
  const [correctionModalOpen, setCorrectionModalOpen] = useState(false);

  /**
   * Carrega os detalhes da NF-e.
   */
  const loadInvoice = useCallback(async () => {
    if (!id) return;
    setIsLoading(true);
    try {
      const data = await invoicesService.getInvoiceById(id);
      setInvoice(data);
    } catch {
      navigate(ROUTES.NFE);
    } finally {
      setIsLoading(false);
    }
  }, [id, navigate]);

  useEffect(() => {
    loadInvoice();
  }, [loadInvoice]);

  /**
   * Recarrega após ação (cancelamento, CC-e).
   */
  const handleActionSuccess = useCallback(() => {
    setCancelModalOpen(false);
    setCorrectionModalOpen(false);
    loadInvoice();
  }, [loadInvoice]);

  if (isLoading) {
    return (
      <PageContainer title="Carregando...">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary" />
        </div>
      </PageContainer>
    );
  }

  if (!invoice) return null;

  const statusConfig = invoiceStatusConfig[invoice.invoiceStatus];
  const canCancel = invoice.invoiceStatus === InvoiceStatusEnum.Authorized;
  const canCorrect = invoice.invoiceStatus === InvoiceStatusEnum.Authorized;

  const tabs: { key: InvoiceDetailTab; label: string; count: number }[] = [
    { key: 'items', label: 'Itens', count: invoice.items.length },
    { key: 'events', label: 'Eventos', count: invoice.events.length + invoice.errors.length },
    { key: 'files', label: 'Arquivos', count: invoice.files.length },
  ];

  return (
    <PageContainer
      title={invoice.number ? `NF-e Nº ${invoice.number}` : 'NF-e (sem número)'}
      description={`Série ${invoice.series} | ${invoice.operationNature}`}
      actions={
        <div className="flex gap-2">
          {canCorrect && (
            <Button variant="outline" onClick={() => setCorrectionModalOpen(true)}>
              <FileEdit className="w-4 h-4" />
              <span className="hidden sm:inline ml-1">CC-e</span>
            </Button>
          )}
          {canCancel && (
            <Button variant="destructive" onClick={() => setCancelModalOpen(true)}>
              <Ban className="w-4 h-4" />
              <span className="hidden sm:inline ml-1">Cancelar</span>
            </Button>
          )}
          <Button variant="outline" onClick={() => navigate(ROUTES.NFE)}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Voltar
          </Button>
        </div>
      }
    >
      <div className="space-y-4">
        {/* Cards de informação */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
          <Card>
            <CardHeader><CardTitle>Informações Gerais</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Status</span>
                <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Operação</span>
                <span>{InvoiceOperationTypeLabels[invoice.operationType]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Finalidade</span>
                <span>{InvoicePurposeLabels[invoice.purpose]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Frete</span>
                <span>{FreightModeLabels[invoice.freightMode]}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Emissão</span>
                <span>{invoice.emissionDate ? formatDate(invoice.emissionDate) : '-'}</span>
              </div>
              {invoice.authorizationProtocol && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Protocolo</span>
                  <span className="font-mono text-xs">{invoice.authorizationProtocol}</span>
                </div>
              )}
              {invoice.accessKey && (
                <div className="pt-2 border-t border-border">
                  <span className="text-muted-foreground text-xs">Chave de Acesso</span>
                  <p className="font-mono text-xs break-all mt-1">{invoice.accessKey}</p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Destinatário</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Nome</span>
                <span className="font-medium">{invoice.recipientName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted-foreground">Documento</span>
                <span>
                  {onlyNumbers(invoice.recipientDocument).length <= 11
                    ? formatCPF(invoice.recipientDocument)
                    : formatCNPJ(invoice.recipientDocument)}
                </span>
              </div>
              {invoice.recipientStateRegistration && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">IE</span>
                  <span>{invoice.recipientStateRegistration}</span>
                </div>
              )}
              {invoice.recipientStreet && (
                <div className="pt-2 border-t border-border">
                  <span className="text-muted-foreground text-xs">Endereço</span>
                  <p className="text-xs mt-1">
                    {invoice.recipientStreet}, {invoice.recipientAddressNumber}
                    {invoice.recipientComplement && ` - ${invoice.recipientComplement}`}
                    <br />
                    {invoice.recipientNeighborhood} - {invoice.recipientCity}/{invoice.recipientState}
                    <br />
                    CEP: {invoice.recipientZipCode}
                  </p>
                </div>
              )}
            </CardContent>
          </Card>

          <Card>
            <CardHeader><CardTitle>Valores</CardTitle></CardHeader>
            <CardContent className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-muted-foreground">Produtos</span>
                <span>{maskCurrency(invoice.totalProductsValue)}</span>
              </div>
              {invoice.totalDiscountValue > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Descontos</span>
                  <span className="text-destructive">-{maskCurrency(invoice.totalDiscountValue)}</span>
                </div>
              )}
              {invoice.freightValue > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Frete</span>
                  <span>{maskCurrency(invoice.freightValue)}</span>
                </div>
              )}
              {invoice.insuranceValue > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Seguro</span>
                  <span>{maskCurrency(invoice.insuranceValue)}</span>
                </div>
              )}
              {invoice.otherExpensesValue > 0 && (
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Outras Desp.</span>
                  <span>{maskCurrency(invoice.otherExpensesValue)}</span>
                </div>
              )}
              <div className="flex justify-between">
                <span className="text-muted-foreground">Impostos</span>
                <span>{maskCurrency(invoice.totalTaxValue)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-border">
                <span className="font-semibold">Total da NF-e</span>
                <span className="font-semibold text-lg">{maskCurrency(invoice.totalInvoiceValue)}</span>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* SEFAZ info */}
        {invoice.sefazStatusMessage && (
          <div className="flex items-center gap-2 p-3 bg-muted/50 rounded-lg text-sm">
            <AlertTriangle className="w-4 h-4 text-muted-foreground flex-shrink-0" />
            <span className="text-muted-foreground">
              SEFAZ [{invoice.sefazStatusCode}]: {invoice.sefazStatusMessage}
            </span>
          </div>
        )}

        {/* Tabs */}
        <div className="flex gap-1 border-b border-border">
          {tabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`px-4 py-2 text-sm font-medium border-b-2 transition-colors ${
                activeTab === tab.key
                  ? 'border-primary text-primary'
                  : 'border-transparent text-muted-foreground hover:text-foreground'
              }`}
            >
              {tab.label} ({tab.count})
            </button>
          ))}
        </div>

        {/* Tab content */}
        {activeTab === 'items' && <InvoiceItemsTable items={invoice.items} />}
        {activeTab === 'events' && <InvoiceTimeline events={invoice.events} errors={invoice.errors} />}
        {activeTab === 'files' && <InvoiceFiles invoiceId={invoice.id} files={invoice.files} />}

        {/* Info adicional */}
        {(invoice.additionalInfo || invoice.fiscalInfo) && (
          <Card>
            <CardHeader><CardTitle>Informações Adicionais</CardTitle></CardHeader>
            <CardContent className="space-y-3 text-sm">
              {invoice.additionalInfo && (
                <div>
                  <span className="text-muted-foreground">Informações Complementares</span>
                  <p className="mt-1">{invoice.additionalInfo}</p>
                </div>
              )}
              {invoice.fiscalInfo && (
                <div>
                  <span className="text-muted-foreground">Informações do Fisco</span>
                  <p className="mt-1">{invoice.fiscalInfo}</p>
                </div>
              )}
            </CardContent>
          </Card>
        )}
      </div>

      {/* Modais */}
      <CancelInvoiceModal
        invoiceId={invoice.id}
        invoiceNumber={invoice.number}
        open={cancelModalOpen}
        onOpenChange={setCancelModalOpen}
        onSuccess={handleActionSuccess}
      />
      <CorrectionLetterModal
        invoiceId={invoice.id}
        invoiceNumber={invoice.number}
        open={correctionModalOpen}
        onOpenChange={setCorrectionModalOpen}
        onSuccess={handleActionSuccess}
      />
    </PageContainer>
  );
};

export default NfeViewPage;
