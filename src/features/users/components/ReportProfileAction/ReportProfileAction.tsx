import { Toast } from '@/components/Toast/Toast';
import { LoginRequiredDialog } from '@/features/auth';

import { useReportProfileAction } from '../../hooks/useReportProfileAction';
import { profileReportTexts } from '../../profile-report.labels';
import { publicProfileLabels as labels } from '../../public-profile.labels';
import type { PublicProfile } from '../../public-profile.types';
import { ReportProfileDialog } from '../ReportProfileDialog/ReportProfileDialog';
import styles from './ReportProfileAction.module.css';

export function ReportProfileAction({ profile }: { profile: PublicProfile }) {
  const action = useReportProfileAction(profile.id);
  if (action.isOwner) return null;
  const target = { id: profile.id, username: profile.username ?? labels.noUsername };
  return (
    <>
      <button type="button" className={styles.report} onClick={action.open}>
        <span aria-hidden="true">⚑</span> {labels.report}
      </button>
      <LoginRequiredDialog open={action.overlay === 'login'} onClose={action.close} />
      {action.overlay === 'report' && (
        <ReportProfileDialog profile={target} onClose={action.close} onDone={action.finish} />
      )}
      <Toast
        message={action.sent ? profileReportTexts.done : null}
        detail={profileReportTexts.doneDetail}
        tone="success"
        onDismiss={action.dismissSent}
      />
    </>
  );
}
