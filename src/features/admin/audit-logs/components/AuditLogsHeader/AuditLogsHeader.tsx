import { Button } from '@/components/Button/Button';
import { Icon } from '@/components/Icon/Icon';

import styles from './AuditLogsHeader.module.css';

interface AuditLogsHeaderProps {
  isExporting: boolean;
  onExport: () => void;
}

export function AuditLogsHeader({ isExporting, onExport }: AuditLogsHeaderProps) {
  return (
    <header className={styles.header}>
      <div className={styles.intro}>
        <h1 className={styles.title}>Logs do sistema</h1>
        <p className={styles.subtitle}>
          Registro de alta integridade contendo todas as intervenções disciplinares, remoções de
          grupos e alterações de permissões pela equipe técnica e de moderação.
        </p>
      </div>
      <span className={styles.export}>
        <Button onClick={onExport} disabled={isExporting}>
          <Icon name="download" size={18} />
          {isExporting ? 'Extraindo…' : 'Extrair Logs'}
        </Button>
      </span>
    </header>
  );
}
