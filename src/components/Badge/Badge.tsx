import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

import styles from './Badge.module.css';

export type BadgeTone = 'neutral' | 'success' | 'positive' | 'warning' | 'danger' | 'info';
export type BadgeShape = 'pill' | 'tag';
export type BadgeSize = 'md' | 'sm';

interface BadgeProps {
  tone?: BadgeTone;
  shape?: BadgeShape;
  size?: BadgeSize;
  children: ReactNode;
}

export function Badge({ tone = 'neutral', shape = 'pill', size = 'md', children }: BadgeProps) {
  return (
    <span
      className={cn(styles.badge, styles[tone], styles[shape], styles[size])}
      data-tone={tone}
      data-shape={shape}
      data-size={size}
    >
      {children}
    </span>
  );
}
