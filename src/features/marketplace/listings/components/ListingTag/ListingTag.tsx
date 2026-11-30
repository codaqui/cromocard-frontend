import type { ReactNode } from 'react';

import { cn } from '@/utils/cn';

import styles from './ListingTag.module.css';

export type ListingTagTone = 'positive' | 'warning' | 'danger' | 'neutral';

interface ListingTagProps {
  tone?: ListingTagTone;
  children: ReactNode;
}

export function ListingTag({ tone = 'neutral', children }: ListingTagProps) {
  return <span className={cn(styles.tag, styles[tone])}>{children}</span>;
}
