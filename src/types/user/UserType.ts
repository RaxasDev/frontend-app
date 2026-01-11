/**
 * Tipos de usuário disponíveis no sistema.
 * IMPORTANTE: Os valores devem corresponder ao enum UserTypeEnum do backend.
 */
export enum UserType {
  /** Cliente com permissões restritas */
  Customer = 0,
  /** Colaborador com permissões básicas */
  Collaborator = 1,
  /** Proprietário com permissões administrativas */
  Owner = 2,
  /** Desenvolvedor com acesso completo */
  Developer = 3,
}
