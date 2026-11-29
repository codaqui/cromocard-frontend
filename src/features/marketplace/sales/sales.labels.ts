import type { SaleStatus, SalesPeriod, SalesTab, SenderField } from './sales.types';

export const salesTabs: readonly SalesTab[] = ['PAID', 'SHIPPED', 'DELIVERED', 'CANCELED'];

const tabLabels: Readonly<Record<SalesTab, string>> = {
  PAID: 'Aguardando envio',
  SHIPPED: 'Em trânsito',
  DELIVERED: 'Entregues',
  CANCELED: 'Cancelados',
};

export const salesTabLabel = (tab: SalesTab, count: number) => `${tabLabels[tab]} (${count})`;

export const saleStatusLabels: Readonly<Record<SaleStatus, string>> = {
  PAID: 'Aguardando envio',
  SHIPPED: 'Em trânsito',
  DELIVERED: 'Entregue',
  COMPLETED: 'Entregue',
  CANCELED: 'Cancelado',
};

export const salesPeriods: readonly { value: SalesPeriod; label: string }[] = [
  { value: 7, label: 'Últimos 7 dias' },
  { value: 30, label: 'Últimos 30 dias' },
  { value: 90, label: 'Últimos 90 dias' },
];

const senderFieldLabels: Readonly<Record<SenderField, string>> = {
  cpf: 'CPF',
  phone: 'telefone',
  address: 'endereço principal',
};

function listOf(items: readonly string[]): string {
  if (items.length <= 1) return items.join('');
  return `${items.slice(0, -1).join(', ')} e ${items.at(-1) ?? ''}`;
}

export const salesTexts = {
  eyebrow: 'Vendedor',
  pendingBadge: (count: number) => `${count} aguardando envio`,
  title: 'Pedidos & Envios',
  intro:
    'Acompanhe suas vendas, gere a etiqueta e poste a carta no prazo. O pagamento é liberado depois da entrega.',
  cards: {
    awaiting: 'Aguardando envio',
    awaitingChip: 'Prazo de até 48h',
    inTransit: 'Em trânsito',
    carriers: listOf,
    deliveredMonth: 'Entregues no mês',
    weekChip: (count: number) => `+${count} esta semana`,
    retained: 'Valor retido',
    retainedHint: 'Liberado após a entrega',
  },
  tabsLabel: 'Status das vendas',
  periodLabel: 'Período',
  columns: ['Pedido', 'Carta', 'Comprador', 'Valor', 'Status', 'Ações'] as const,
  tableLabel: 'Vendas',
  itemLabel: 'vendas',
  unit: '1 un.',
  released: 'Pagamento liberado',
  shipIn: (hours: number) => `Envie em até ${hours}h`,
  overdue: 'Prazo de envio vencido',
  generate: 'Gerar etiqueta',
  track: 'Acompanhar',
  details: 'Ver detalhes',
  empty: 'Você ainda não tem vendas. Quando alguém comprar uma carta sua, o pedido aparece aqui.',
  createListing: 'Criar anúncio',
  emptyTab: (days: number) => `Nenhum pedido nesta aba nos últimos ${days} dias.`,
  loading: 'Carregando suas vendas…',
  error: 'Não foi possível carregar suas vendas.',
  retry: 'Tentar de novo',
};

const releaseWhen = (days: number) => {
  if (days === 0) return 'logo após a entrega';
  return `${days} ${days === 1 ? 'dia' : 'dias'} após a entrega`;
};

export const labelTexts = {
  title: 'Gerar etiqueta',
  generatedTitle: 'Etiqueta gerada',
  detailsTitle: 'Detalhes do pedido',
  headline: (code: string, hours: number) => `Pedido ${code} • prazo para envio: ${hours}h`,
  overdueHeadline: (code: string) => `Pedido ${code} • prazo de envio vencido`,
  detailsHeadline: (code: string, status: string) => `Pedido ${code} • ${status}`,
  buyer: (name: string, amount: string) => `Comprador: ${name} • ${amount}`,
  retained: 'Pagamento retido',
  deliveryAddress: 'Endereço de entrega',
  shippingTitle: 'Frete escolhido pelo comprador',
  shippingLine: (method: string, amount: string) => `${method} • ${amount} pago pelo comprador`,
  packageTitle: 'Pacote padrão',
  packageLine: (dimensions: string, weight: string, value: string) =>
    `Envelope ${dimensions}, ${weight} • valor declarado ${value}`,
  sender: (address: string) => `Remetente: seu endereço principal (${address})`,
  notice: (net: string, days: number) =>
    `A etiqueta é comprada pelo Melhor Envio e o código de rastreio entra no pedido. O valor líquido de ${net} (menos a taxa de 5%) vai para sua conta Stripe quando o comprador confirmar o recebimento, ou ${releaseWhen(days)}.`,
  agency: 'Agência de postagem',
  agencyPlaceholder: 'Escolha a agência',
  agenciesLoading: 'Carregando as agências…',
  noAgency:
    'Não há agência da Jadlog na cidade do seu endereço principal. Troque o endereço principal no Perfil ou fale com o suporte.',
  agenciesError: 'Não foi possível carregar as agências agora. Tente de novo em instantes.',
  senderMissing: (fields: readonly SenderField[]) =>
    `Para gerar a etiqueta, complete no seu Perfil: ${listOf(fields.map((field) => senderFieldLabels[field]))}.`,
  goToProfile: 'Ir para o Perfil',
  rejected: (reason: string) => `O Melhor Envio recusou a etiqueta: ${reason}`,
  failure: 'Não foi possível gerar a etiqueta agora. Tente novamente.',
  printFailure: 'Não foi possível abrir a etiqueta agora. Tente novamente.',
  cancel: 'Cancelar',
  confirm: 'Gerar etiqueta',
  generating: 'Gerando etiqueta…',
  close: 'Fechar',
  print: 'Imprimir etiqueta',
  trackingTitle: 'Código de rastreio',
  trackingLine: (code: string, method: string) => `${code} • ${method}`,
  postBy: (date: string) =>
    `Imprima a etiqueta, cole no envelope e poste até ${date}. O comprador recebe o código por e-mail.`,
  postNow: 'Imprima a etiqueta, cole no envelope e poste. O comprador recebe o código por e-mail.',
  loading: 'Carregando o pedido…',
  loadError: 'Não foi possível carregar o pedido.',
};
