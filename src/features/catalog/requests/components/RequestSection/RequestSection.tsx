import type { ReactNode } from 'react';

import styles from './RequestSection.module.css';

interface RequestSectionProps {
  step: string;
  title: string;
  subtitle: string;
  badge?: string;
  children: ReactNode;
}

/** Bloco numerado do formulário ("01 Identificação Básica da Carta"), como no frame 1160-24389. */
export function RequestSection({ step, title, subtitle, badge, children }: RequestSectionProps) {
  return (
    <section className={styles.section} aria-label={title}>
      <header className={styles.header}>
        <span className={styles.step}>{step}</span>
        <div className={styles.titles}>
          <h2 className={styles.title}>{title}</h2>
          <p className={styles.subtitle}>{subtitle}</p>
        </div>
        {badge && <span className={styles.badge}>{badge}</span>}
      </header>
      <div className={styles.body}>{children}</div>
    </section>
  );
}

interface FieldHeadingProps {
  label: string;
  aside?: ReactNode;
}

/**
 * Rótulo visível com o texto de apoio à direita ("Conforme estampado no papel"). O campo leva o
 * mesmo rótulo escondido (`hideLabel`), que é o que o leitor de tela anuncia.
 */
export function FieldHeading({ label, aside }: FieldHeadingProps) {
  return (
    <div className={styles.fieldHeading}>
      <span className={styles.label} aria-hidden="true">
        {label}
      </span>
      {aside && <span className={styles.aside}>{aside}</span>}
    </div>
  );
}
