import { formatDate } from '@/utils/formatDate';

export const achievementsLabels = {
  myTitle: '🏅 Conquistas',
  publicTitle: 'Conquistas',
  empty: 'Nenhuma conquista obtida',
  notObtained: 'Ainda não obtida',
  criteria: 'Como conquistar',
  unavailable: 'Os detalhes desta conquista não podem ser exibidos.',
  loadError: 'Não foi possível carregar as conquistas.',
};

export const counterLabel = (obtained: number, total: number) =>
  `${String(obtained)} de ${String(total)} • aparecem no seu perfil público`;

export const obtainedOnLabel = (isoDate: string) => `Obtida em ${formatDate(isoDate)}`;
