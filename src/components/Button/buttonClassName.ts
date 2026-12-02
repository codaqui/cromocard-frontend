import { cn } from '@/utils/cn';

import styles from './Button.module.css';
import type { ButtonSize, ButtonVariant } from './Button';

interface ButtonLook {
  variant: ButtonVariant;
  size?: ButtonSize;
  className?: string;
}

export function buttonClassName({ variant, size = 'md', className }: ButtonLook) {
  return cn(styles.button, styles[variant], styles[size], className);
}
