export const checkoutTexts = {
  eyebrow: 'Compra',
  title: 'Checkout',
  intro: 'Confira o endereço e escolha o frete. O pagamento é feito na página segura da Stripe.',
  address: 'Endereço de entrega',
  newAddress: '+ Cadastrar novo endereço',
  noAddress: 'Cadastre um endereço para ver as opções de frete.',
  cpf: 'CPF do comprador',
  cpfHint: 'O CPF vai na declaração de conteúdo do envio. Pedimos uma vez só.',
  cpfPlaceholder: '000.000.000-00',
  shipping: 'Frete',
  quoting: 'Calculando o frete…',
  noShipping: (zipCode: string) => `Não há frete disponível para o CEP ${zipCode}.`,
  noShippingHint: 'Escolha outro endereço ou cadastre um novo para ver as opções de frete.',
  shippingError: 'Não foi possível calcular o frete agora. Tente novamente em instantes.',
  sellerWithoutAddress:
    'Este vendedor ainda não pode enviar cartas. Escolha outro anúncio desta carta.',
  summary: 'Resumo',
  card: 'Carta',
  freight: 'Frete',
  total: 'Total',
  pay: 'Ir para o pagamento',
  paying: 'Abrindo o pagamento…',
  payNote:
    'Você paga com cartão na página segura da Stripe. A carta fica reservada por 30 minutos. O valor fica retido pela CromoCard até a entrega.',
  chooseAddress: 'Escolha um endereço com frete disponível para continuar.',
  unavailable: 'Esta carta não está mais disponível.',
  backToListing: 'Voltar ao anúncio',
  genericError: 'Não foi possível abrir o pagamento. Tente novamente.',
} as const;

export const addressFormTexts = {
  title: 'Novo endereço',
  label: 'Nome do endereço',
  labelPlaceholder: 'Ex.: Casa, Trabalho',
  zipCode: 'CEP',
  street: 'Rua',
  number: 'Número',
  complement: 'Complemento (opcional)',
  neighborhood: 'Bairro',
  city: 'Cidade',
  state: 'UF',
  save: 'Salvar endereço',
  cancel: 'Cancelar',
  error: 'Não foi possível salvar o endereço. Tente novamente.',
} as const;

export const paymentResultTexts = {
  confirmedTitle: 'Pagamento confirmado',
  confirmedText:
    'O vendedor tem até 2 dias para enviar a carta. Você recebe o código de rastreio por e-mail e acompanha tudo em Meus pedidos.',
  viewOrder: 'Ver pedido',
  keepShopping: 'Continuar comprando',
  waitingTitle: 'Confirmando o pagamento…',
  waitingText: 'Estamos aguardando a confirmação da Stripe. Isso leva só alguns segundos.',
  slowText: 'A confirmação pode levar alguns minutos. Você acompanha o pedido em Meus pedidos.',
  failedTitle: 'Pagamento não concluído',
  failedSummary: (code: string) => `Pedido ${code} cancelado: pagamento não concluído`,
  failedText:
    'O pagamento foi cancelado ou os 30 minutos de reserva acabaram. A carta voltou a ficar disponível e nada foi cobrado.',
  retry: 'Tentar de novo',
  backToListing: 'Voltar ao anúncio',
  loadError: 'Não foi possível carregar o pedido.',
} as const;
