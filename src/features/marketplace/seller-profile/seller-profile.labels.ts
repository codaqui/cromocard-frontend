export const SELLER_PROFILE_TEXT = {
  openButton: 'Editar perfil da loja',
  title: 'Editar Perfil do Vendedor',
  subtitle: 'Atualize as informações da sua loja pública.',
  storeName: 'Nome da loja',
  logoAndBanner: 'Logo da Loja',
  logo: 'Logo (1:1)',
  logoHint: 'Arraste ou clique para enviar',
  logoInvalid: 'Envie uma imagem PNG, JPG ou WEBP de até 4 MB',
  logoUploadError: 'Não foi possível enviar o logo. Tente de novo.',
  bio: 'Bio da loja',
  cancel: 'Cancelar',
  save: 'Salvar Perfil',
  saved: 'Perfil da loja atualizado',
  saveError: 'Não foi possível salvar o perfil da loja. Tente de novo.',
  loading: 'Carregando o perfil da loja…',
  loadError: 'Não foi possível carregar o perfil da loja',
  storeNameLocked: 'O nome da loja muda depois do credenciamento de vendedor.',
} as const;

const STORE_DOMAIN = 'cromocard.com.br/u/';

export const storeAddressLabel = (username: string | null) =>
  `Endereço da loja: ${STORE_DOMAIN}${username ?? ''}`;
