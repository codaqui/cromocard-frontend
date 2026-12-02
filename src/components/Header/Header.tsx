import type { ReactNode } from 'react';
import { Link } from 'react-router';

import { BrandLogo } from '@/components/BrandLogo/BrandLogo';
import { cn } from '@/utils/cn';

import styles from './Header.module.css';

interface HeaderProps {
  homePath: string;
  wrapOnTablet?: boolean;
  children?: ReactNode;
}

export function Header({ homePath, wrapOnTablet = false, children }: HeaderProps) {
  return (
    <header className={cn(styles.header, wrapOnTablet && styles.wrapOnTablet)}>
      <Link to={homePath} className={styles.brand} aria-label="CromoCard">
        <BrandLogo />
      </Link>
      <div className={styles.actions}>{children}</div>
    </header>
  );
}
