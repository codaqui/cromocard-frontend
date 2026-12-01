import type { SelectOption } from '@/components/Select/Select';
import type { UserRole } from '@/types/authenticated-user';

export const BIO_MAX_LENGTH = 300;
export const AVATAR_MAX_MEGABYTES = 4;
export const PUBLIC_PROFILE_BASE = 'cromocard.com.br/u/';

export const profileTexts = {
  eyebrow: 'MINHA CONTA',
  title: 'Perfil',
  description: 'Seus dados, sua foto, os endereços de entrega e a acessibilidade.',
  loadError: 'Não foi possível carregar o seu perfil.',
};

export const personalInfoTexts = {
  title: 'Informações pessoais',
  name: 'Nome Completo',
  nameWithError: 'Nome completo',
  username: 'Nome de usuário',
  email: 'E-mail',
  verified: 'Verificado',
  phone: 'Celular',
  phonePlaceholder: '(11) 91234-5678',
  bio: 'Conte um pouco sobre você',
  bioCounter: (length: number) => `${length} / ${BIO_MAX_LENGTH} caracteres`,
  discard: 'Descartar',
  save: 'Salvar alterações',
  saved: 'Perfil atualizado',
  savedDetail: 'Suas alterações foram salvas.',
  saveError: 'Não foi possível salvar as alterações. Tente de novo.',
};

export const profileCardTexts = {
  changePhoto: 'Alterar Foto',
  removePhoto: 'Remover foto',
  photoHint: `Recomendado 500x500px (PNG, JPG ou WEBP até ${AVATAR_MAX_MEGABYTES}MB)`,
  status: 'STATUS',
  member: 'MEMBRO',
  memberSince: (year: number) => `Desde ${year}`,
  photoRemoved: 'Foto removida',
};

export const profileRoleLabels: Record<UserRole, string> = {
  CUSTOMER: 'Colecionador',
  SELLER: 'Vendedor',
  ADMIN: 'Administrador',
};

export const avatarDialogTexts = {
  title: 'Alterar Foto do Perfil',
  subtitle: 'A foto aparece no seu perfil público, nos grupos e nas mensagens.',
  importLabel: 'IMPORTAR NOVO ARQUIVO',
  drop: 'Clique ou arraste um novo arquivo aqui',
  dropHint: `PNG, JPG ou WEBP (Resolução recomendada 500x500, máx. ${AVATAR_MAX_MEGABYTES}MB)`,
  fileInput: 'Arquivo da foto',
  remove: 'Remover Foto Atual',
  cancel: 'Cancelar',
  apply: 'Aplicar e Salvar Foto',
  tooLarge: `A foto passa de ${AVATAR_MAX_MEGABYTES} MB. Escolha um arquivo menor.`,
  invalidType: 'Envie uma imagem PNG, JPG ou WEBP.',
  saved: 'Foto atualizada',
};

export const addressListTexts = {
  title: 'Endereços de entrega',
  description: 'Usados para calcular o frete e receber as compras.',
  add: '+ Adicionar Novo Endereço',
  empty: 'Nenhum endereço cadastrado ainda.',
  loadError: 'Não foi possível carregar os endereços.',
  primary: 'Endereço Principal (Padrão)',
  secondary: 'SECUNDÁRIO',
  makePrimary: 'Tornar Padrão',
  edit: (label: string) => `Editar ${label}`,
  remove: (label: string) => `Remover ${label}`,
  primaryLocked: 'Escolha outro endereço como principal antes de remover este.',
  country: 'Brasil',
  saved: 'Endereço salvo',
  removed: 'Endereço removido',
  madePrimary: 'Endereço principal atualizado',
  actionError: 'Não foi possível concluir. Tente de novo.',
};

export const addressFormTexts = {
  newTitle: 'Novo endereço',
  editTitle: 'Editar Endereço',
  editSubtitle: 'Atualize os seus dados de endereço',
  zipCode: 'CEP (CÓDIGO POSTAL) *',
  zipCodeHint: 'Preenche a rua pelo CEP',
  searchZipCode: 'Buscar CEP',
  street: 'LOGRADOURO (RUA, AVENIDA, ALAMEDA) *',
  number: 'NÚMERO *',
  complement: 'COMPLEMENTO (OPCIONAL)',
  neighborhood: 'BAIRRO *',
  city: 'CIDADE *',
  state: 'ESTADO (UF) *',
  statePlaceholder: 'Selecione',
  label: 'IDENTIFICAÇÃO / RÓTULO DO ENDEREÇO',
  labelPlaceholder: 'Ex.: Casa, Trabalho',
  primary: 'Definir como Endereço Principal',
  primaryHint: 'Vem escolhido no checkout.',
  cancel: 'Cancelar',
  saveNew: 'Salvar Endereço',
  saveEdit: 'Salvar Alterações',
  removeThis: 'Remover este Endereço',
  zipCodeNotFound: 'CEP não encontrado. Preencha o endereço à mão.',
  zipCodeUnavailable: 'A busca de CEP está fora do ar agora. Preencha o endereço à mão.',
  zipCodeInvalid: 'Informe o CEP com 8 dígitos para buscar.',
  error: 'Não foi possível salvar o endereço. Confira os campos.',
};

export const removeAddressTexts = {
  eyebrow: 'ENDEREÇO',
  title: 'Remover este endereço de entrega?',
  description: 'Tem certeza de que deseja remover o endereço cadastrado da sua conta?',
  defaultBadge: 'ENDEREÇO PADRÃO',
  attention: 'Atenção',
  warning: 'Se este for o seu endereço principal, escolha outro como principal antes de remover.',
  cancel: 'Cancelar',
  confirm: 'Remover endereço',
};

const BRAZILIAN_STATES: [string, string][] = [
  ['AC', 'Acre'],
  ['AL', 'Alagoas'],
  ['AP', 'Amapá'],
  ['AM', 'Amazonas'],
  ['BA', 'Bahia'],
  ['CE', 'Ceará'],
  ['DF', 'Distrito Federal'],
  ['ES', 'Espírito Santo'],
  ['GO', 'Goiás'],
  ['MA', 'Maranhão'],
  ['MT', 'Mato Grosso'],
  ['MS', 'Mato Grosso do Sul'],
  ['MG', 'Minas Gerais'],
  ['PA', 'Pará'],
  ['PB', 'Paraíba'],
  ['PR', 'Paraná'],
  ['PE', 'Pernambuco'],
  ['PI', 'Piauí'],
  ['RJ', 'Rio de Janeiro'],
  ['RN', 'Rio Grande do Norte'],
  ['RS', 'Rio Grande do Sul'],
  ['RO', 'Rondônia'],
  ['RR', 'Roraima'],
  ['SC', 'Santa Catarina'],
  ['SP', 'São Paulo'],
  ['SE', 'Sergipe'],
  ['TO', 'Tocantins'],
];

export const stateOptions: SelectOption[] = BRAZILIAN_STATES.map(([uf, name]) => ({
  value: uf,
  label: `${name} (${uf})`,
}));
