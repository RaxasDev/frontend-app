import { CustomerType } from '@/types';

/**
 * Utilitários para formatação de documentos (CPF/CNPJ).
 */

/**
 * Formata um CPF no padrão XXX.XXX.XXX-XX.
 * @param cpf - CPF a ser formatado (apenas números)
 * @returns CPF formatado ou o valor original se inválido
 */
export const formatCPF = (cpf: string): string => {
  const cleaned = cpf.replace(/\D/g, '');
  if (cleaned.length !== 11) return cpf;
  return cleaned.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
};

/**
 * Formata um CNPJ no padrão XX.XXX.XXX/XXXX-XX.
 * @param cnpj - CNPJ a ser formatado (apenas números)
 * @returns CNPJ formatado ou o valor original se inválido
 */
export const formatCNPJ = (cnpj: string): string => {
  const cleaned = cnpj.replace(/\D/g, '');
  if (cleaned.length !== 14) return cnpj;
  return cleaned.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
};

/**
 * Formata um documento (CPF ou CNPJ) baseado no tipo de cliente.
 * @param document - Documento a ser formatado
 * @param type - Tipo de cliente (PF ou PJ)
 * @returns Documento formatado
 */
export const formatDocument = (document: string, type: CustomerType): string => {
  if (!document) return '-';
  return type === CustomerType.PF ? formatCPF(document) : formatCNPJ(document);
};
