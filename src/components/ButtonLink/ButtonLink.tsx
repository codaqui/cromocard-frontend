import { Link, type LinkProps } from 'react-router';

import type { ButtonSize, ButtonVariant } from '@/components/Button/Button';
import { buttonClassName } from '@/components/Button/buttonClassName';
import { cn } from '@/utils/cn';

import styles from './ButtonLink.module.css';

interface ButtonLinkProps extends LinkProps {
  variant?: ButtonVariant;
  size?: ButtonSize;
}

export function ButtonLink({
  variant = 'primary',
  size = 'md',
  className,
  ...props
}: ButtonLinkProps) {
  return (
    <Link
      className={buttonClassName({ variant, size, className: cn(styles.link, className) })}
      data-variant={variant}
      {...props}
    />
  );
}
