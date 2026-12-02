import { Link } from 'react-router';

import { Select } from '@/components/Select/Select';
import { paths } from '@/routes/paths';

import { labelTexts as texts } from '../../sales.labels';
import { useAgencies } from '../../sales.queries';
import type { SaleDetail } from '../../sales.types';
import styles from './LabelFields.module.css';

interface AgencyFieldProps {
  sale: SaleDetail;
  agencyId: string;
  onChange: (agencyId: string) => void;
}

export function AgencyField({ sale, agencyId, onChange }: AgencyFieldProps) {
  const agencies = useAgencies(sale.id, sale.requiresAgency);
  if (!sale.requiresAgency) return null;
  if (agencies.isPending) return <p className={styles.hint}>{texts.agenciesLoading}</p>;
  if (agencies.isError) return <p className={styles.alert}>{texts.agenciesError}</p>;
  if (agencies.data.length === 0) return <p className={styles.alert}>{texts.noAgency}</p>;
  return (
    <Select
      label={texts.agency}
      placeholder={texts.agencyPlaceholder}
      value={agencyId}
      onChange={(event) => onChange(event.target.value)}
      options={agencies.data.map(({ id, name, address }) => ({
        value: id,
        label: `${name} — ${address}`,
      }))}
    />
  );
}

export function SenderMissing({ sale }: { sale: SaleDetail }) {
  if (sale.senderMissing.length === 0) return null;
  return (
    <p className={styles.alert}>
      {texts.senderMissing(sale.senderMissing)}{' '}
      <Link to={paths.profile} className={styles.link}>
        {texts.goToProfile}
      </Link>
    </p>
  );
}
