/**
 * Utilitários para máscaras de input.
 * Fornece funções para aplicar e remover máscaras de campos de formulário.
 */

/**
 * Remove todos os caracteres não numéricos de uma string.
 * @param value - Valor a ser limpo
 * @returns String apenas com números
 */
export const onlyNumbers = (value: string): string => {
  return value.replace(/\D/g, '');
};

/**
 * Aplica máscara de CPF (000.000.000-00).
 * @param value - Valor a ser mascarado
 * @returns Valor com máscara de CPF
 */
export const maskCPF = (value: string): string => {
  const cleaned = onlyNumbers(value);
  const limited = cleaned.slice(0, 11);
  
  return limited
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d{1,2})$/, '$1-$2');
};

/**
 * Aplica máscara de CNPJ (00.000.000/0000-00).
 * @param value - Valor a ser mascarado
 * @returns Valor com máscara de CNPJ
 */
export const maskCNPJ = (value: string): string => {
  const cleaned = onlyNumbers(value);
  const limited = cleaned.slice(0, 14);
  
  return limited
    .replace(/(\d{2})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1.$2')
    .replace(/(\d{3})(\d)/, '$1/$2')
    .replace(/(\d{4})(\d{1,2})$/, '$1-$2');
};

/**
 * Aplica máscara de documento (CPF ou CNPJ) baseado no tamanho.
 * @param value - Valor a ser mascarado
 * @returns Valor com máscara apropriada
 */
export const maskDocument = (value: string): string => {
  const cleaned = onlyNumbers(value);
  if (cleaned.length <= 11) {
    return maskCPF(value);
  }
  return maskCNPJ(value);
};

/**
 * Aplica máscara de telefone ((00) 00000-0000 ou (00) 0000-0000).
 * @param value - Valor a ser mascarado
 * @returns Valor com máscara de telefone
 */
export const maskPhone = (value: string): string => {
  const cleaned = onlyNumbers(value);
  const limited = cleaned.slice(0, 11);
  
  if (limited.length <= 10) {
    // Telefone fixo: (00) 0000-0000
    return limited
      .replace(/(\d{2})(\d)/, '($1) $2')
      .replace(/(\d{4})(\d{1,4})$/, '$1-$2');
  }
  
  // Celular: (00) 00000-0000
  return limited
    .replace(/(\d{2})(\d)/, '($1) $2')
    .replace(/(\d{5})(\d{1,4})$/, '$1-$2');
};

/**
 * Aplica máscara de CEP (00000-000).
 * @param value - Valor a ser mascarado
 * @returns Valor com máscara de CEP
 */
export const maskCEP = (value: string): string => {
  const cleaned = onlyNumbers(value);
  const limited = cleaned.slice(0, 8);
  
  return limited.replace(/(\d{5})(\d{1,3})$/, '$1-$2');
};

/**
 * Aplica máscara de moeda brasileira (R$ 0,00).
 * @param value - Valor a ser mascarado (em centavos ou string)
 * @returns Valor formatado como moeda
 */
export const maskCurrency = (value: string | number): string => {
  const numericValue = typeof value === 'string' ? onlyNumbers(value) : value;
  const cents = Number(numericValue) || 0;
  
  return new Intl.NumberFormat('pt-BR', {
    style: 'currency',
    currency: 'BRL',
  }).format(cents / 100);
};

/**
 * Aplica máscara de data (00/00/0000).
 * @param value - Valor a ser mascarado
 * @returns Valor com máscara de data
 */
export const maskDate = (value: string): string => {
  const cleaned = onlyNumbers(value);
  const limited = cleaned.slice(0, 8);
  
  return limited
    .replace(/(\d{2})(\d)/, '$1/$2')
    .replace(/(\d{2})(\d)/, '$1/$2');
};

/**
 * Aplica máscara de CNAE (0000-0/00).
 * @param value - Valor a ser mascarado
 * @returns Valor com máscara de CNAE
 */
export const maskCNAE = (value: string): string => {
  const cleaned = onlyNumbers(value);
  const limited = cleaned.slice(0, 7);
  
  // Formato: 0000-0/00
  return limited
    .replace(/(\d{4})(\d)/, '$1-$2')
    .replace(/(\d{1})(\d{1,2})$/, '$1/$2');
};

/**
 * Aplica máscara de NCM (0000.00.00).
 * @param value - Código NCM com 8 dígitos
 * @returns Valor com máscara de NCM
 */
export const maskNCM = (value: string): string => {
  const cleaned = onlyNumbers(value);
  if (cleaned.length !== 8) return value;
  return `${cleaned.slice(0, 4)}.${cleaned.slice(4, 6)}.${cleaned.slice(6, 8)}`;
};

/**
 * Tipo de máscara disponível.
 */
export type MaskType = 'cpf' | 'cnpj' | 'document' | 'phone' | 'cep' | 'currency' | 'date' | 'cnae';

/**
 * Mapeamento de tipos de máscara para funções.
 */
const maskFunctions: Record<MaskType, (value: string) => string> = {
  cpf: maskCPF,
  cnpj: maskCNPJ,
  document: maskDocument,
  phone: maskPhone,
  cep: maskCEP,
  currency: (v) => maskCurrency(v),
  date: maskDate,
  cnae: maskCNAE,
};

/**
 * Aplica uma máscara pelo tipo.
 * @param value - Valor a ser mascarado
 * @param type - Tipo de máscara
 * @returns Valor mascarado
 */
export const applyMask = (value: string, type: MaskType): string => {
  const maskFn = maskFunctions[type];
  return maskFn ? maskFn(value) : value;
};

/**
 * Remove máscara e retorna apenas números.
 * @param value - Valor com máscara
 * @returns Valor sem máscara (apenas números)
 */
export const unmask = (value: string): string => {
  return onlyNumbers(value);
};
