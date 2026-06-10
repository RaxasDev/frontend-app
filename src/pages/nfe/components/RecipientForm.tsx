import { useState, useEffect, useCallback } from 'react';
import { Loader2 } from 'lucide-react';
import { Input, MaskedInput, Label, Select, AsyncSelect, type SelectOption } from '@/components/ui';
import { addressService } from '@/services/address';
import type { EmitInvoiceRecipient } from '@/types';
import type { SearchSelectResult, SearchSelectItem, SearchSelectParams } from '@/types/common';
import { useCepLookup } from '../hooks/useCepLookup';

interface RecipientFormProps {
  recipient: EmitInvoiceRecipient;
  onChange: (field: keyof EmitInvoiceRecipient, value: string) => void;
  fieldErrors?: Record<string, string>;
}

/**
 * Formulário de dados do destinatário da NF-e.
 * Inclui máscaras, busca de CEP, e selects de cidade/estado.
 */
const RecipientForm: React.FC<RecipientFormProps> = ({ recipient, onChange, fieldErrors = {} }) => {
  const { lookupCep, isLoading: isCepLoading } = useCepLookup();
  const [stateOptions, setStateOptions] = useState<SelectOption[]>([]);
  const [stateIdMap, setStateIdMap] = useState<Map<string, string>>(new Map());
  const [stateChangeCounter, setStateChangeCounter] = useState(0);
  const [cityInitialOption, setCityInitialOption] = useState<SearchSelectItem | undefined>(undefined);

  useEffect(() => {
    const loadStates = async () => {
      try {
        const result = await addressService.getStates({ pageSize: 50 });
        const options = result.items.map(s => ({
          value: s.abbreviation,
          label: `${s.abbreviation} - ${s.name}`,
        }));
        const idMap = new Map(result.items.map(s => [s.abbreviation, s.id]));
        setStateOptions(options);
        setStateIdMap(idMap);
      } catch {
        // Falha silenciosa ao carregar estados
      }
    };
    loadStates();
  }, []);

  const selectedStateId = stateIdMap.get(recipient.state ?? '') || '';

  const loadCities = useCallback(async ({ search, pageNumber }: SearchSelectParams): Promise<SearchSelectResult> => {
    if (!selectedStateId) return { items: [], totalItems: 0, hasMore: false };
    return addressService.searchCities({ search, stateId: selectedStateId, pageSize: 30, pageNumber });
  }, [selectedStateId]);

  const handleCepBlur = useCallback(async () => {
    const cep = recipient.zipCode ?? '';
    if (cep.replace(/\D/g, '').length !== 8) return;

    const result = await lookupCep(cep);
    if (!result) return;

    if (result.street) onChange('street', result.street);
    if (result.neighborhood) onChange('neighborhood', result.neighborhood);
    if (result.state) onChange('state', result.state);

    if (result.ibgeCode) {
      try {
        const city = await addressService.getCityByIbgeCode(result.ibgeCode);
        const cityId = city.id;
        const cityName = city.name;
        onChange('city', cityName);
        onChange('cityCode', cityId);
        setCityInitialOption({ id: cityId, label: cityName });
      } catch {
        if (result.city) {
          onChange('city', result.city);
          onChange('cityCode', '');
          setCityInitialOption({ id: result.city, label: result.city });
        }
      }
      setStateChangeCounter(c => c + 1);
    } else if (result.city) {
      onChange('city', result.city);
      setCityInitialOption({ id: result.city, label: result.city });
      setStateChangeCounter(c => c + 1);
    }
  }, [recipient.zipCode, lookupCep, onChange]);

  const handleStateChange = useCallback((e: { target: { value: string } }) => {
    const value = e.target.value;
    onChange('state', value);
    onChange('city', '');
    onChange('cityCode', '');
    setCityInitialOption(undefined);
    setStateChangeCounter(c => c + 1);
  }, [onChange]);

  const handleCitySelect = useCallback(async (value: string | null, item: SearchSelectItem | null) => {
    if (!value || !item) {
      onChange('city', '');
      onChange('cityCode', '');
      setCityInitialOption(undefined);
      return;
    }

    onChange('city', item.label);

    try {
      const selectedCity = await addressService.getCityById(value);
      const ibgeCode = selectedCity.ibgeCode?.trim() || '';

      onChange('cityCode', ibgeCode);
      setCityInitialOption({ id: ibgeCode || value, label: item.label });
    } catch {
      onChange('cityCode', '');
      setCityInitialOption({ id: value, label: item.label });
    }
  }, [onChange]);

  return (
    <div className="space-y-4">
      {/* Nome e Documento */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>Nome / Razão Social *</Label>
          <Input
            placeholder="Nome completo ou razão social"
            value={recipient.name}
            onChange={(e) => onChange('name', e.target.value)}
            error={fieldErrors['recipient.name']}
          />
        </div>
        <div className="space-y-2">
          <Label>CPF / CNPJ *</Label>
          <MaskedInput
            mask="document"
            placeholder="000.000.000-00"
            value={recipient.document}
            onChange={(value) => onChange('document', value)}
            className={fieldErrors['recipient.document'] ? 'border-destructive' : ''}
          />
          {fieldErrors['recipient.document'] && (
            <p className="text-xs text-destructive mt-1">{fieldErrors['recipient.document']}</p>
          )}
        </div>
      </div>

      {/* IE, Email, Telefone */}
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
            type="email"
            placeholder="email@exemplo.com"
            value={recipient.email ?? ''}
            onChange={(e) => onChange('email', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Telefone</Label>
          <MaskedInput
            mask="phone"
            placeholder="(00) 00000-0000"
            value={recipient.phone ?? ''}
            onChange={(value) => onChange('phone', value)}
          />
        </div>
      </div>

      {/* CEP + Endereço */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Label>CEP</Label>
          <div className="relative">
            <MaskedInput
              mask="cep"
              placeholder="00000-000"
              value={recipient.zipCode ?? ''}
              onChange={(value) => onChange('zipCode', value)}
              onBlur={handleCepBlur}
            />
            {isCepLoading && (
              <div className="absolute right-3 top-1/2 -translate-y-1/2">
                <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
              </div>
            )}
          </div>
        </div>
        <div className="sm:col-span-2 space-y-2">
          <Label>Logradouro</Label>
          <Input
            placeholder="Rua, Av, etc."
            value={recipient.street ?? ''}
            onChange={(e) => onChange('street', e.target.value)}
          />
        </div>
        <div className="space-y-2">
          <Label>Número</Label>
          <Input
            placeholder="Nº"
            value={recipient.addressNumber ?? ''}
            onChange={(e) => onChange('addressNumber', e.target.value)}
          />
        </div>
      </div>

      {/* Complemento, Bairro, UF, Cidade */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="space-y-2">
          <Label>Complemento</Label>
          <Input
            placeholder="Sala, Apto..."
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
          <Label>UF</Label>
          <Select
            options={stateOptions}
            value={recipient.state ?? ''}
            onChange={handleStateChange}
            placeholder="UF..."
          />
        </div>
        <div className="space-y-2">
          <Label>Cidade</Label>
          <AsyncSelect
            key={stateChangeCounter}
            loadOptions={loadCities}
            value={recipient.cityCode ?? ''}
            onChange={handleCitySelect}
            placeholder={selectedStateId ? 'Buscar cidade...' : 'Selecione a UF'}
            disabled={!selectedStateId && !recipient.city}
            initialOption={cityInitialOption}
            searchPlaceholder="Digite para buscar..."
          />
        </div>
      </div>
    </div>
  );
};

export default RecipientForm;
