import type { Achievement } from './achievements.types';

export const figmaAchievements: Achievement[] = [
  {
    id: 'a1',
    name: 'Primeiro álbum',
    description: 'Adicionou o primeiro álbum',
    iconUrl: '🏁',
    obtainedAt: '2026-10-20T13:00:00.000Z',
  },
  {
    id: 'a2',
    name: 'Álbum completo',
    description: 'Completou um álbum',
    iconUrl: '🏆',
    obtainedAt: '2026-11-10T13:00:00.000Z',
  },
  {
    id: 'a3',
    name: '100 cartas',
    description: 'Marcou 100 cartas como possuo',
    iconUrl: '🃏',
    obtainedAt: '2026-11-22T13:00:00.000Z',
  },
  {
    id: 'a4',
    name: 'Primeiro grupo',
    description: 'Entrou num grupo da comunidade',
    iconUrl: '👥',
    obtainedAt: null,
  },
  {
    id: 'a5',
    name: 'Veterano',
    description: '1 ano na CromoCard',
    iconUrl: '⭐',
    obtainedAt: null,
  },
];

export const obtainedOnly = figmaAchievements.filter(({ obtainedAt }) => obtainedAt !== null);
