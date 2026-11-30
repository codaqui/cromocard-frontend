import type { OrderStatus } from './checkout.types';
import type { OrderTab } from './orders.types';

export const orderStatusLabels: Record<OrderStatus, string> = {
  AWAITING_PAYMENT: 'Aguardando pagamento',
  PAID: 'Pago',
  SHIPPED: 'Enviado',
  DELIVERED: 'Entregue',
  COMPLETED: 'Concluído',
  CANCELED: 'Cancelado',
};

export const orderTabs: OrderTab[] = [
  'ALL',
  'AWAITING_PAYMENT',
  'PAID',
  'SHIPPED',
  'DELIVERED',
  'COMPLETED',
  'CANCELED',
];

export const orderTabLabel = (tab: OrderTab, count: number) =>
  `${tab === 'ALL' ? 'Todos' : orderStatusLabels[tab]} (${count})`;

const statusGuidance: Record<Exclude<OrderStatus, 'CANCELED'>, string> = {
  AWAITING_PAYMENT: 'Conclua o pagamento em até 30 minutos ou o pedido é cancelado.',
  PAID: 'O vendedor vai enviar a carta.',
  SHIPPED: 'Acompanhe a entrega pela transportadora.',
  DELIVERED: 'Confira a carta e confirme o recebimento.',
  COMPLETED: 'O valor foi liberado ao vendedor.',
};

const reasonOf = (reason: string | null) => (reason ?? '—').replace(/\.+$/, '');

export function statusSubtitleOf(status: OrderStatus, cancelReason: string | null): string {
  const label = orderStatusLabels[status];
  if (status === 'CANCELED') return `Status: ${label}. Motivo: ${reasonOf(cancelReason)}.`;
  return `Status: ${label}. ${statusGuidance[status]}`;
}

export const myOrdersTexts = {
  eyebrow: 'COMPRAS',
  title: 'Meus pedidos',
  intro: 'Acompanhe o pagamento, o envio e a entrega das suas compras.',
  tabsLabel: 'Filtrar pedidos por status',
  tableLabel: 'Pedidos',
  columns: ['Pedido', 'Carta', 'Vendedor', 'Data', 'Total', 'Status'],
  viewOrder: 'Ver pedido',
  empty: 'Você ainda não possui pedidos.',
  emptyTab: 'Nenhum pedido com este status.',
  loading: 'Carregando pedidos…',
  error: 'Não foi possível carregar seus pedidos. Tente de novo.',
  itemLabel: 'pedidos',
};

export const orderDetailTexts = {
  breadcrumbLabel: 'Caminho',
  myOrders: 'Meus pedidos',
  tracking: 'Acompanhamento',
  paid: 'Pago',
  shipped: 'Enviado',
  delivered: 'Entregue',
  completed: 'Concluído',
  retained: 'valor retido pela CromoCard',
  confirmedByCarrier: 'confirmado pela transportadora',
  releasedToSeller: 'valor liberado ao vendedor',
  releaseOn: (date: string) =>
    `O valor é liberado ao vendedor em ${date} ou assim que você confirmar o recebimento.`,
  trackingCode: (code: string) => `código ${code}`,
  trackDelivery: (carrierPhrase: string) => `Acompanhar entrega ${carrierPhrase} →`,
  canceled: 'Pedido cancelado',
  reason: (reason: string | null) => `Motivo: ${reasonOf(reason)}.`,
  refunded: (amount: string, date: string) =>
    `O valor de ${amount} foi reembolsado no seu cartão em ${date}.`,
  address: 'Endereço de entrega',
  summary: 'Resumo',
  confirmReceipt: 'Confirmar recebimento',
  supportNotice:
    'Se a carta chegou diferente do anúncio, não confirme: o suporte analisa e pode devolver seu dinheiro.',
  talkToSupport: 'Falar com o suporte',
  reportProblem: 'Relatar problema',
  problemReported: (date: string) =>
    `Status: Problema relatado em ${date}. O pagamento fica retido até o suporte analisar.`,
  loading: 'Carregando o pedido…',
  error: 'Não foi possível carregar o pedido. Tente de novo.',
  notFound: 'Pedido não encontrado.',
};

export const confirmReceiptTexts = {
  title: 'Confirmar recebimento?',
  message:
    'Confira se a carta chegou como anunciada. Ao confirmar, o valor (menos a taxa de 5%) é liberado ao vendedor e o pedido é concluído. Depois disso não é possível pedir reembolso pela CromoCard.',
  cancel: 'Cancelar',
  confirm: 'Confirmar recebimento',
  failure: 'Não foi possível confirmar agora. Tente de novo em instantes.',
  success: 'Recebimento confirmado. O valor foi liberado ao vendedor.',
};

export const reportProblemTexts = {
  title: 'Relatar problema',
  message:
    'Conte o que aconteceu: a carta chegou errada, danificada ou não chegou. O pagamento fica retido até o suporte analisar.',
  description: 'Descreva o problema',
  counter: (length: number, max: number) => `${length}/${max}`,
  cancel: 'Cancelar',
  submit: 'Relatar problema',
  submitting: 'Aguarde…',
  success: 'Problema relatado. O pagamento fica retido até o suporte analisar.',
};
