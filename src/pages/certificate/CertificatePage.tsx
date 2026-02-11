import { useState, useEffect, useCallback } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  ShieldCheck,
  ShieldX,
  ShieldAlert,
  Upload,
  AlertTriangle,
  RefreshCw,
  Clock,
  CheckCircle2,
  XCircle,
} from 'lucide-react';
import { PageContainer } from '@/components/layout';
import {
  Button,
  Card,
  CardContent,
  CardHeader,
  CardTitle,
  Badge,
  Label,
  Input,
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  ConfirmationModal,
} from '@/components/ui';
import { useMyLicenses } from '@/hooks';
import { certificatesService } from '@/services/certificates';
import type { CertificateStatus } from '@/types';
import { CertificateStatusEnum, CertificateStatusLabels } from '@/types/certificate/enums';
import { formatDate } from '@/utils';

/** Valor numérico do LicenseTypeEnum.NfeEmitter no backend */
const NFE_EMITTER_LICENSE = 1;

/**
 * Schema para upload de certificado.
 */
const uploadSchema = z.object({
  password: z.string().min(1, 'Informe a senha do certificado'),
});

type UploadFormData = z.infer<typeof uploadSchema>;

/**
 * Configuração de status do certificado para badges.
 */
const certificateStatusConfig: Record<CertificateStatusEnum, { label: string; variant: 'success' | 'warning' | 'danger' | 'default' }> = {
  [CertificateStatusEnum.Pending]: { label: CertificateStatusLabels[CertificateStatusEnum.Pending], variant: 'default' },
  [CertificateStatusEnum.Active]: { label: CertificateStatusLabels[CertificateStatusEnum.Active], variant: 'success' },
  [CertificateStatusEnum.Expired]: { label: CertificateStatusLabels[CertificateStatusEnum.Expired], variant: 'danger' },
  [CertificateStatusEnum.Revoked]: { label: CertificateStatusLabels[CertificateStatusEnum.Revoked], variant: 'warning' },
};

/**
 * Página de gerenciamento do certificado digital (Portal do Cliente).
 */
const CertificatePage: React.FC = () => {
  const { activeLicenses, isLoading: isLoadingLicense } = useMyLicenses();
  const hasNfeLicense = activeLicenses.includes(NFE_EMITTER_LICENSE);

  const [isLoading, setIsLoading] = useState(true);
  const [certStatus, setCertStatus] = useState<CertificateStatus | null>(null);
  const [uploadOpen, setUploadOpen] = useState(false);
  const [revokeOpen, setRevokeOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [isRevoking, setIsRevoking] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);

  const { register, handleSubmit, reset, formState: { errors } } = useForm<UploadFormData>({
    resolver: zodResolver(uploadSchema),
  });

  /**
   * Carrega o status do certificado.
   */
  const loadStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      const data = await certificatesService.getMyCertificateStatus();
      setCertStatus(data);
    } catch {
      // Sem certificado ou erro
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    if (hasNfeLicense) {
      loadStatus();
    }
  }, [hasNfeLicense, loadStatus]);

  /**
   * Submete upload do certificado.
   */
  const onUploadSubmit = async (data: UploadFormData) => {
    if (!selectedFile) return;

    setIsUploading(true);
    try {
      await certificatesService.uploadCertificate(selectedFile, data.password);
      setUploadOpen(false);
      setSelectedFile(null);
      reset();
      loadStatus();
    } catch {
      // Toast exibido pelo interceptor
    } finally {
      setIsUploading(false);
    }
  };

  /**
   * Revoga o certificado ativo.
   */
  const handleRevoke = async () => {
    if (!certStatus?.certificateId) return;

    setIsRevoking(true);
    try {
      await certificatesService.revokeCertificate(certStatus.certificateId);
      setRevokeOpen(false);
      loadStatus();
    } catch {
      // Toast exibido pelo interceptor
    } finally {
      setIsRevoking(false);
    }
  };

  const handleUploadClose = () => {
    setUploadOpen(false);
    setSelectedFile(null);
    reset();
  };

  if (isLoadingLicense || isLoading) {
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
      <PageContainer title="Certificado Digital" description="Gerencie seu certificado digital A1">
        <Card>
          <CardContent className="p-8">
            <div className="flex flex-col items-center justify-center text-center py-12">
              <ShieldX className="w-16 h-16 text-destructive/60 mb-4" />
              <h2 className="text-xl font-semibold mb-2">Módulo não contratado</h2>
              <p className="text-muted-foreground max-w-md">
                O módulo de NF-e não está incluído no seu plano atual.
                Entre em contato com o administrador para contratar esta funcionalidade.
              </p>
            </div>
          </CardContent>
        </Card>
      </PageContainer>
    );
  }

  const hasCert = certStatus?.hasActiveCertificate;
  const statusConfig = certStatus?.certificateStatus != null
    ? certificateStatusConfig[certStatus.certificateStatus]
    : null;

  return (
    <PageContainer
      title="Certificado Digital"
      description="Gerencie seu certificado digital A1"
      actions={
        <div className="flex gap-2">
          <Button variant="outline" onClick={loadStatus} disabled={isLoading}>
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin' : ''}`} />
            <span className="hidden sm:inline ml-2">Atualizar</span>
          </Button>
          <Button onClick={() => setUploadOpen(true)}>
            <Upload className="w-4 h-4" />
            <span className="hidden sm:inline ml-1">
              {hasCert ? 'Substituir' : 'Enviar Certificado'}
            </span>
          </Button>
        </div>
      }
    >
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Status do Certificado */}
        <Card>
          <CardHeader><CardTitle>Status do Certificado</CardTitle></CardHeader>
          <CardContent>
            {!hasCert ? (
              <div className="flex flex-col items-center text-center py-8">
                <ShieldAlert className="w-12 h-12 text-muted-foreground mb-3" />
                <p className="font-medium mb-1">Nenhum certificado ativo</p>
                <p className="text-sm text-muted-foreground">
                  Envie um certificado digital A1 (.pfx ou .p12) para habilitar a emissão de NF-e.
                </p>
              </div>
            ) : (
              <div className="space-y-3 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Status</span>
                  {statusConfig && <Badge variant={statusConfig.variant}>{statusConfig.label}</Badge>}
                </div>
                {certStatus.companyName && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Empresa</span>
                    <span className="font-medium">{certStatus.companyName}</span>
                  </div>
                )}
                {certStatus.cnpjCpf && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">CNPJ/CPF</span>
                    <span className="font-mono text-xs">{certStatus.cnpjCpf}</span>
                  </div>
                )}
                {certStatus.expiresAt && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Validade</span>
                    <span>{formatDate(certStatus.expiresAt)}</span>
                  </div>
                )}
                {certStatus.daysUntilExpiration != null && (
                  <div className="flex justify-between">
                    <span className="text-muted-foreground">Dias restantes</span>
                    <span className={certStatus.daysUntilExpiration <= 30 ? 'text-destructive font-medium' : ''}>
                      {certStatus.daysUntilExpiration} dias
                    </span>
                  </div>
                )}
              </div>
            )}
          </CardContent>
        </Card>

        {/* Indicadores */}
        <Card>
          <CardHeader><CardTitle>Prontidão para Emissão</CardTitle></CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-3">
              {hasCert
                ? <CheckCircle2 className="w-5 h-5 text-green-500" />
                : <XCircle className="w-5 h-5 text-destructive" />}
              <span className="text-sm">Certificado digital ativo</span>
            </div>
            <div className="flex items-center gap-3">
              {certStatus?.isSyncedWithNuvemFiscal
                ? <CheckCircle2 className="w-5 h-5 text-green-500" />
                : <Clock className="w-5 h-5 text-muted-foreground" />}
              <span className="text-sm">Sincronizado com Nuvem Fiscal</span>
            </div>
            <div className="flex items-center gap-3">
              {certStatus?.canEmit
                ? <CheckCircle2 className="w-5 h-5 text-green-500" />
                : <XCircle className="w-5 h-5 text-destructive" />}
              <span className="text-sm">Pronto para emitir NF-e</span>
            </div>

            {hasCert && certStatus.certificateStatus === CertificateStatusEnum.Active && (
              <div className="pt-3 border-t border-border">
                <Button variant="outline" size="sm" className="text-destructive" onClick={() => setRevokeOpen(true)}>
                  Revogar Certificado
                </Button>
              </div>
            )}

            {certStatus?.daysUntilExpiration != null && certStatus.daysUntilExpiration <= 30 && certStatus.daysUntilExpiration > 0 && (
              <div className="flex items-center gap-2 p-3 bg-warning/10 rounded-md">
                <AlertTriangle className="w-4 h-4 text-warning flex-shrink-0" />
                <span className="text-xs">
                  Seu certificado expira em {certStatus.daysUntilExpiration} dias. Providencie a renovação.
                </span>
              </div>
            )}
          </CardContent>
        </Card>
      </div>

      {/* Modal de Upload */}
      <Dialog open={uploadOpen} onOpenChange={handleUploadClose}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              <ShieldCheck className="w-5 h-5 inline mr-2" />
              Enviar Certificado Digital
            </DialogTitle>
          </DialogHeader>

          <form onSubmit={handleSubmit(onUploadSubmit)}>
            <div className="px-4 pt-4 space-y-4 pb-4">
              <div className="space-y-2">
                <Label>Arquivo (.pfx ou .p12) *</Label>
                <input
                  type="file"
                  accept=".pfx,.p12"
                  onChange={(e) => setSelectedFile(e.target.files?.[0] ?? null)}
                  className="w-full text-sm file:mr-4 file:py-2 file:px-4 file:rounded-md file:border-0 file:text-sm file:font-medium file:bg-primary/10 file:text-primary hover:file:bg-primary/20"
                />
              </div>

              <div className="space-y-2">
                <Label>Senha do Certificado *</Label>
                <Input
                  type="password"
                  placeholder="Senha do arquivo .pfx"
                  {...register('password')}
                />
                {errors.password && (
                  <p className="text-destructive text-xs">{errors.password.message}</p>
                )}
              </div>
            </div>

            <DialogFooter>
              <Button type="button" variant="outline" onClick={handleUploadClose}>
                Cancelar
              </Button>
              <Button type="submit" disabled={isUploading || !selectedFile}>
                {isUploading ? 'Enviando...' : 'Enviar'}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Modal de Revogação */}
      <ConfirmationModal
        isOpen={revokeOpen}
        onClose={() => setRevokeOpen(false)}
        title="Revogar Certificado"
        description="Tem certeza que deseja revogar o certificado ativo? Você não poderá emitir NF-e até enviar um novo certificado."
        confirmText={isRevoking ? 'Revogando...' : 'Revogar'}
        variant="danger"
        isLoading={isRevoking}
        onConfirm={handleRevoke}
      />
    </PageContainer>
  );
};

export default CertificatePage;
