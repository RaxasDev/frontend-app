import type { CompanySize, BranchType, SecondaryActivity, Partner } from './CompanyInfo';

/**
 * Interface para endereco retornado pela consulta CNPJ.
 */
export interface CnpjAddress {
  /** Rua/Logradouro */
  street: string;
  /** Numero */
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
  /** Pais */
  country: string;
}

/**
 * Interface para resposta da consulta CNPJ.
 * Dados retornados pela Brasil API ja traduzidos.
 */
export interface CnpjInfo {
  /** CNPJ consultado */
  cnpj: string;
  /** Razao social da empresa */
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
  /** Codigo CNAE principal */
  mainActivityCode: number;
  /** Descricao do CNAE principal */
  mainActivityDescription: string;
  /** Natureza juridica */
  legalNature: string;
  /** Data de inicio das atividades (ISO string) */
  activityStartDate: string | null;
  /** Capital social */
  shareCapital: number;
  /** CNAEs secundarios */
  secondaryActivities: SecondaryActivity[];
  /** Sócios e administradores (QSA) */
  partners: Partner[];
  /** Situacao cadastral (ativa, inativa, etc) */
  registrationStatus: string;
  /** Indica se a empresa esta ativa */
  isActive: boolean;
  /** Dados de endereco */
  address: CnpjAddress;
}
