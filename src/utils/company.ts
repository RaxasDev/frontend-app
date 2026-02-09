/**
 * Utilitários para formatação de dados de empresa.
 * Fornece funções para formatar valores relacionados a empresas.
 */

/**
 * Verifica se um código CNAE é válido (não zerado).
 * @param code - Código CNAE (número ou string)
 * @returns true se o código for válido, false se for zerado
 * @example isValidCnae(0) // false
 * @example isValidCnae(1234567) // true
 * @example isValidCnae("0000000") // false
 */
export const isValidCnae = (code: number | string): boolean => {
  if (typeof code === 'string') {
    const cleaned = code.replace(/\D/g, '');
    return cleaned.length > 0 && parseInt(cleaned, 10) > 0;
  }
  return !isNaN(code) && code > 0;
};

/**
 * Formata código CNAE no padrão 0000-0/00.
 * @param code - Código CNAE (número ou string de 7 dígitos)
 * @returns Código formatado (ex: "4711-3/02")
 * @example formatCnae(4711302) // "4711-3/02"
 * @example formatCnae("4711302") // "4711-3/02"
 */
export const formatCnae = (code: number | string): string => {
  const codeStr = String(code).padStart(7, '0');
  
  if (codeStr.length !== 7) {
    return codeStr;
  }
  
  // Formato: 0000-0/00
  return `${codeStr.slice(0, 4)}-${codeStr.slice(4, 5)}/${codeStr.slice(5, 7)}`;
};

/**
 * Formata valor monetário em Reais (R$).
 * @param value - Valor em reais (já em reais, não centavos)
 * @returns Valor formatado (ex: "R$ 1.000.000,50")
 * @example formatShareCapital(1000000.50) // "R$ 1.000.000,50"
 */
export const formatShareCapital = (value: number): string => {
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);
};

/**
 * Formata data ISO para formato brasileiro (DD/MM/YYYY).
 * @param isoDate - Data em formato ISO (ex: "2020-03-15T00:00:00")
 * @returns Data formatada (ex: "15/03/2020")
 * @example formatBrazilianDate("2020-03-15T00:00:00") // "15/03/2020"
 */
export const formatBrazilianDate = (isoDate: string | null): string => {
  if (!isoDate) {
    return 'Não informada';
  }
  
  try {
    const date = new Date(isoDate);
    return date.toLocaleDateString('pt-BR', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric',
    });
  } catch {
    return 'Data inválida';
  }
};

/**
 * Traduz o tipo de sócio para português.
 * @param type - Tipo do sócio (1=Individual, 2=Company, 3=Foreign)
 * @returns Texto traduzido
 */
export const translatePartnerType = (type: number): string => {
  const types: Record<number, string> = {
    1: 'Pessoa Física',
    2: 'Pessoa Jurídica',
    3: 'Estrangeiro',
  };
  
  return types[type] || 'Não informado';
};

/**
 * Traduz o porte da empresa para português.
 * @param size - Porte da empresa (0-3)
 * @returns Texto traduzido
 */
export const translateCompanySize = (size: number): string => {
  const sizes: Record<number, string> = {
    0: 'Não informado',
    1: 'Microempresa',
    2: 'Pequeno porte',
    3: 'Demais (Médio/Grande)',
  };
  
  return sizes[size] || 'Não informado';
};

/**
 * Traduz o tipo de estabelecimento para português.
 * @param type - Tipo de estabelecimento (1=Matriz, 2=Filial)
 * @returns Texto traduzido
 */
export const translateBranchType = (type: number): string => {
  const types: Record<number, string> = {
    1: 'Matriz',
    2: 'Filial',
  };
  
  return types[type] || 'Não informado';
};
