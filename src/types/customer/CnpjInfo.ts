import type { CompanySize, BranchType, SecondaryActivity, Partner } from './CompanyInfo';

/**
 * Interface para endereço retornado pela consulta CNPJ.
 */
export interface CnpjAddress {
  /** Rua/Logradouro */
  street: string;
  /** Número */
  number: string | null;
  /** Complemento */
  complement: string | null;
  /** Bairro */
  neighborhood: string | null;
  /** CEP */
  zipCode: string;
  /** Cidade */
  city: string;
  /** Estado (UF) */
  state: string;
  /** País */
  country: string;
}

/**
 * Interface para resposta da consulta CNPJ.
 * Dados retornados pela Brasil API já traduzidos.
 */
export interface CnpjInfo {
  /** CNPJ consultado */
  cnpj: string;
  /** Razão social da empresa */
  legalName: string;
  /** Nome fantasia da empresa */
  tradeName: string | null;
  /** Email da empresa */
  email: string | null;
  /** Telefone da empresa */
  phone: string | null;
  /** Porte da empresa */
  size: CompanySize;
  /** Tipo de estabelecimento (Matriz ou Filial) */
  branchType: BranchType;
  /** Código CNAE principal (7 digitos, ex: "4541201") */
  mainActivityCode: string;
  /** Descrição do CNAE principal */
  mainActivityDescription: string;
  /** Natureza jurídica */
  legalNature: string;
  /** Data de início das atividades (ISO string) */
  activityStartDate: string | null;
  /** Capital social */
  shareCapital: number;
  /** CNAEs secundários */
  secondaryActivities: SecondaryActivity[];
  /** Sócios e administradores (QSA) */
  partners: Partner[];
  /** Situação cadastral (ativa, inativa, etc) */
  registrationStatus: string;
  /** Indica se a empresa está ativa */
  isActive: boolean;
  /** Dados de endereço */
  address: CnpjAddress;
}
