import { orderStatusLabels } from '@/features/marketplace';

import type { AdminOrderPeriod, AdminOrderTab } from './admin-orders.types';

const plural = (count: number, one: string, many: string) => (count === 1 ? one : many);

const tabLabels: Record<AdminOrderTab, string> = {
  ALL: 'Todos',
  ...orderStatusLabels,
  PROBLEM_REPORTED: 'Problema relatado',
};

export const adminOrderTabLabel = (tab: AdminOrderTab, count?: number) =>
  count === undefined ? tabLabels[tab] : `${tabLabels[tab]} (${count})`;

export const adminOrderPeriods: readonly { value: AdminOrderPeriod; label: string }[] = [
  { value: '7', label: 'Últimos 7 dias' },
  { value: '30', label: 'Últimos 30 dias' },
  { value: '90', label: 'Últimos 90 dias' },
  { value: 'all', label: 'Todos' },
];

export const adminOrdersTexts = {
  menu: 'Pedidos e pagamentos',
  eyebrow: 'BACKOFFICE • MARKETPLACE',
  title: 'Pedidos e pagamentos',
  intro: 'Acompanhe o pagamento, o envio e o repasse de cada pedido e resolva as exceções.',
  summaryLabel: 'Totais',
  custody: 'Em custódia',
  custodyHint: (count: number) => `${count} ${plural(count, 'pedido', 'pedidos')}`,
  toRelease: 'A liberar em 7 dias',
  toReleaseHint: (count: number) =>
    `${count} ${plural(count, 'pedido entregue', 'pedidos entregues')}`,
  released: 'Liberado no mês',
  releasedHint: (count: number) =>
    `${count} ${plural(count, 'pedido concluído', 'pedidos concluídos')}`,
  pendingTransfers: 'Repasses pendentes',
  pendingTransfersHint: 'Falha na transferência',
  summaryError: 'Não foi possível carregar os totais.',
  searchLabel: 'Buscar por pedido, comprador ou vendedor',
  periodLabel: 'Período:',
  tabsLabel: 'Filtrar pedidos por status',
  panelTitle: 'Pedidos',
  countBadge: (shown: number, total: number) => `${shown} de ${total} pedidos`,
  columns: ['Pedido', 'Carta', 'Comprador e vendedor', 'Valor', 'Status'] as const,
  actionsColumn: 'Ações',
  soldBy: (handle: string) => `vendido por ${handle}`,
  view: 'Ver',
  viewLabel: (code: string) => `Ver o pedido ${code}`,
  itemLabel: 'pedidos',
  late: 'Atrasado',
  releasePending: 'Repasse pendente',
  problemReported: 'Problema relatado',
  reservedUntil: (time: string) => `Reserva até ${time}`,
  shipBy: (date: string) => `Prazo até ${date}`,
  noLabelFor: (days: number) => `Sem etiqueta há ${days} ${plural(days, 'dia', 'dias')}`,
  releasesOn: (date: string) => `Libera em ${date}`,
  transferFailed: 'Falha na Stripe',
  releasedOn: (date: string) => `Liberado em ${date}`,
  refunded: 'Reembolsado',
  empty: 'Nenhum pedido encontrado',
  emptyMessage: 'Confira o número do pedido ou o nome de usuário, ou limpe os filtros.',
  clearFilters: 'Limpar filtros',
  loading: 'Carregando pedidos…',
  error: 'Não foi possível carregar os pedidos',
  retry: 'Tentar de novo',
};

export const orderDetailTexts = {
  kicker: 'Pedido',
  timeline: 'Linha do tempo',
  paid: 'Pago',
  shipped: 'Etiqueta gerada e enviado',
  delivered: 'Entregue',
  confirmedByTracking: 'confirmado pelo rastreio',
  releaseStep: 'Liberação automática',
  releaseForecast: (date: string, days: number) =>
    `Prevista para ${date} (${days} ${plural(days, 'dia', 'dias')} após a entrega)`,
  releasedAt: (dateTime: string) => `Liberado em ${dateTime}`,
  canceledAt: (dateTime: string) => `Cancelado e reembolsado em ${dateTime}`,
  payment: 'Pagamento',
  card: 'Carta',
  freight: (method: string) => `Frete (${method})`,
  total: 'Total pago pelo comprador',
  fee: 'Taxa CromoCard (5%)',
  feeValue: (amount: string) => `− ${amount}`,
  net: 'Líquido do vendedor',
  charge: 'Pagamento na Stripe',
  transfer: 'Transferência',
  awaitingRelease: 'Aguardando liberação',
  shipping: 'Envio',
  service: 'Serviço',
  trackingCode: 'Código de rastreio',
  trackingLink: 'Abrir rastreio no Melhor Envio ↗',
  problem: 'Problema relatado',
  reportedAt: (dateTime: string) => `Relatado em ${dateTime}`,
  people: 'Comprador e vendedor',
  buyerRole: 'Comprador',
  sellerRole: 'Vendedor',
  stripeReady: 'conta Stripe pronta',
  cancel: 'Cancelar e reembolsar',
  release: 'Liberar agora',
  actionsNote:
    'Cancelar e reembolsar fica disponível até a liberação. Depois de Concluído, o pedido não tem mais ações.',
  closed: 'Pedido encerrado: não há ações disponíveis.',
  loading: 'Carregando o pedido…',
  error: 'Não foi possível carregar o pedido',
};

export const cancelRefundTexts = {
  title: (code: string) => `Cancelar e reembolsar o pedido ${code}?`,
  message: (amount: string) =>
    `O comprador recebe de volta ${amount} (carta e frete) no cartão usado na compra. O pedido fica Cancelado e nada é transferido ao vendedor. Essa ação não pode ser desfeita.`,
  reasonLabel: 'Motivo (obrigatório)',
  reasonPlaceholder:
    'Descreva o motivo do cancelamento (o comprador e o vendedor recebem este texto por e-mail)',
  reasonRequired: 'O motivo é obrigatório.',
  back: 'Voltar',
  confirm: 'Cancelar e reembolsar',
  success: (code: string) => `Pedido ${code} cancelado e reembolsado.`,
  successDetail: 'O comprador e o vendedor foram avisados por e-mail.',
};

export const releaseNowTexts = {
  title: 'Liberar o pagamento agora?',
  message: (net: string, seller: string, items: string) =>
    `${net} vão para a conta Stripe de ${seller} (${items} da carta menos a taxa de 5%). O pedido fica Concluído e não pode mais ser cancelado.`,
  hint: 'Use quando o comprador confirmou fora da plataforma ou quando o repasse automático falhou.',
  back: 'Voltar',
  confirm: 'Liberar agora',
  success: (code: string) => `Pagamento do pedido ${code} liberado.`,
  successDetail: 'O vendedor foi avisado por e-mail.',
  stripeNotReady: 'A conta Stripe do vendedor não está pronta',
};
