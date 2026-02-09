import { Input, Label } from '@/components/ui';
import type { EmitInvoiceRecipient } from '@/types';

/**
 * Props do formulário de destinatário.
 */
interface RecipientFormProps {
  recipient: EmitInvoiceRecipient;
  onChange: (field: keyof EmitInvoiceRecipient, value: string) => void;
}

/**
 * Formulário de dados do destinatário da NF-e.
 */
const RecipientForm: React.FC<RecipientFormProps> = ({ recipient, onChange }) => {
  return (
    <div className="space-y-4">
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Nome / Razão Social *</Label>
          <Input
            placeholder="Nome do destinatário"
            value={recipient.name}
            onChange={(e) => onChange('name', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>CPF / CNPJ *</Label>
          <Input
            placeholder="Documento do destinatário"
            value={recipient.document}
            onChange={(e) => onChange('document', e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>Inscrição Estadual</Label>
          <Input
            placeholder="IE"
            value={recipient.stateRegistration ?? ''}
            onChange={(e) => onChange('stateRegistration', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>E-mail</Label>
          <Input
            placeholder="E-mail"
            value={recipient.email ?? ''}
            onChange={(e) => onChange('email', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Telefone</Label>
          <Input
            placeholder="Telefone"
            value={recipient.phone ?? ''}
            onChange={(e) => onChange('phone', e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="sm:col-span-2 space-y-2">
          <Label>Logradouro</Label>
          <Input
            placeholder="Rua, Avenida..."
            value={recipient.street ?? ''}
            onChange={(e) => onChange('street', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Número</Label>
          <Input
            placeholder="Número"
            value={recipient.addressNumber ?? ''}
            onChange={(e) => onChange('addressNumber', e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Label>Complemento</Label>
          <Input
            placeholder="Apto, Sala..."
            value={recipient.complement ?? ''}
            onChange={(e) => onChange('complement', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Bairro</Label>
          <Input
            placeholder="Bairro"
            value={recipient.neighborhood ?? ''}
            onChange={(e) => onChange('neighborhood', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Cidade</Label>
          <Input
            placeholder="Cidade"
            value={recipient.city ?? ''}
            onChange={(e) => onChange('city', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>UF</Label>
          <Input
            placeholder="UF"
            maxLength={2}
            value={recipient.state ?? ''}
            onChange={(e) => onChange('state', e.target.value)}
          />
        </div>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>CEP</Label>
          <Input
            placeholder="00000-000"
            value={recipient.zipCode ?? ''}
            onChange={(e) => onChange('zipCode', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Código IBGE Cidade</Label>
          <Input
            placeholder="Código IBGE"
            value={recipient.cityCode ?? ''}
            onChange={(e) => onChange('cityCode', e.target.value)}
          />
        </div>
      </div>
    </div>
  );
};

export default RecipientForm;
