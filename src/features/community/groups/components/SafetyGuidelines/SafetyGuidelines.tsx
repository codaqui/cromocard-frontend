import { Link } from 'react-router';

import { Icon } from '@/components/Icon/Icon';
import { paths } from '@/routes/paths';

import styles from './SafetyGuidelines.module.css';

export function SafetyGuidelines() {
  return (
    <aside className={styles.panel} aria-labelledby="safety-guidelines-title">
      <h2 id="safety-guidelines-title" className={styles.title}>
        <Icon name="shield" size={20} />
        Diretrizes de Segurança
      </h2>
      <p className={styles.text}>
        Negocie com respeito, nunca compartilhe senhas ou dados de pagamento no chat e prefira o
        Marketplace do CromoCard para comprar e vender cartas.
      </p>
      <Link className={styles.link} to={paths.terms}>
        Ver Termos Completos
      </Link>
    </aside>
  );
}
