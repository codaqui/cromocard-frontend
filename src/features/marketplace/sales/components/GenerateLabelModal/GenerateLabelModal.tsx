import { Button } from '@/components/Button/Button';
import { ErrorState } from '@/components/ErrorState/ErrorState';
import { Icon } from '@/components/Icon/Icon';
import { LoadingState } from '@/components/LoadingState/LoadingState';
import { Modal } from '@/components/Modal/Modal';

import { useGenerateLabel } from '../../hooks/useGenerateLabel';
import type { LabelMode } from '../../hooks/useSalesPage';
import { hoursLeftOf, orderCodeOf } from '../../sales.format';
import { labelTexts as texts, saleStatusLabels, salesTexts } from '../../sales.labels';
import { usePrintLabel, useSaleDetail } from '../../sales.queries';
import type { SaleDetail, SaleListItem } from '../../sales.types';
import { AgencyField, SenderMissing } from '../LabelFields/LabelFields';
import { LabelGeneratedView } from '../LabelGeneratedView/LabelGeneratedView';
import { LabelNotice, LabelSummary } from '../LabelSummary/LabelSummary';
import styles from './GenerateLabelModal.module.css';

interface GenerateLabelModalProps {
  sale: SaleListItem;
  mode: LabelMode;
  onClose: () => void;
}

type Generator = ReturnType<typeof useGenerateLabel>;

function subtitleOf(sale: SaleListItem, mode: LabelMode): string {
  const code = orderCodeOf(sale.code);
  if (mode === 'generate') {
    const hours = sale.shipBy ? hoursLeftOf(sale.shipBy, new Date()) : 0;
    return hours > 0 ? texts.headline(code, hours) : texts.overdueHeadline(code);
  }
  const status = saleStatusLabels[sale.status];
  return texts.detailsHeadline(
    code,
    sale.status === 'COMPLETED' ? `${status} • ${salesTexts.released}` : status,
  );
}

function canGenerate(sale: SaleDetail, generator: Generator): boolean {
  if (sale.senderMissing.length > 0 || generator.isGenerating) return false;
  return !sale.requiresAgency || generator.agencyId !== '';
}

function GenerateBody({ sale, generator }: { sale: SaleDetail; generator: Generator }) {
  const { label } = generator;
  return (
    <div className={styles.body}>
      {label && (
        <LabelGeneratedView
          trackingCode={label.trackingCode}
          shippingMethod={label.shippingMethod}
          postBy={label.postBy}
        />
      )}
      <LabelSummary sale={sale} />
      {!label && (
        <AgencyField sale={sale} agencyId={generator.agencyId} onChange={generator.setAgencyId} />
      )}
      <LabelNotice sale={sale} />
      {!label && <SenderMissing sale={sale} />}
      {generator.error && !label && (
        <p className={styles.alert} role="alert">
          {generator.error}
        </p>
      )}
    </div>
  );
}

function PrintButton({ saleId }: { saleId: string }) {
  const print = usePrintLabel(saleId);
  const open = () =>
    print.mutate(undefined, {
      onSuccess: (url) => window.open(url, '_blank', 'noopener,noreferrer'),
    });
  return (
    <>
      {print.isError && (
        <p className={styles.alert} role="alert">
          {texts.printFailure}
        </p>
      )}
      <Button className={styles.footerButton} onClick={open} disabled={print.isPending}>
        <Icon name="check" size={14} />
        {texts.print}
      </Button>
    </>
  );
}

function ConfirmButton({ sale, generator }: { sale: SaleDetail; generator: Generator }) {
  return (
    <Button
      className={styles.footerButton}
      onClick={generator.generate}
      disabled={!canGenerate(sale, generator)}
      aria-busy={generator.isGenerating}
    >
      <Icon name="check" size={14} />
      {generator.isGenerating ? texts.generating : texts.confirm}
    </Button>
  );
}

function GenerateFooter({ sale, generator, onClose }: FooterProps & { sale: SaleDetail }) {
  if (generator.label) return <DoneFooter saleId={sale.id} onClose={onClose} />;
  return (
    <>
      <Button variant="secondary" className={styles.footerButton} onClick={onClose}>
        {texts.cancel}
      </Button>
      <ConfirmButton sale={sale} generator={generator} />
    </>
  );
}

function DoneFooter({ saleId, onClose }: { saleId: string; onClose: () => void }) {
  return (
    <>
      <Button variant="secondary" className={styles.footerButton} onClick={onClose}>
        {texts.close}
      </Button>
      <PrintButton saleId={saleId} />
    </>
  );
}

function DetailsBody({ sale }: { sale: SaleDetail }) {
  return (
    <div className={styles.body}>
      {sale.trackingCode && (
        <LabelGeneratedView trackingCode={sale.trackingCode} shippingMethod={sale.shippingMethod} />
      )}
      <LabelSummary sale={sale} />
    </div>
  );
}

function titleOf(mode: LabelMode, generated: boolean): string {
  if (mode === 'details') return texts.detailsTitle;
  return generated ? texts.generatedTitle : texts.title;
}

function modalContentOf(
  detail: ReturnType<typeof useSaleDetail>,
  mode: LabelMode,
  generator: Generator,
) {
  if (detail.isPending) return <LoadingState message={texts.loading} />;
  if (detail.isError) return <ErrorState message={texts.loadError} />;
  if (mode === 'details') return <DetailsBody sale={detail.data} />;
  return <GenerateBody sale={detail.data} generator={generator} />;
}

interface FooterProps {
  generator: Generator;
  onClose: () => void;
}

function footerOf(detail: ReturnType<typeof useSaleDetail>, mode: LabelMode, footer: FooterProps) {
  if (!detail.data) return undefined;
  if (mode === 'details') return <DoneFooter saleId={detail.data.id} onClose={footer.onClose} />;
  return <GenerateFooter sale={detail.data} {...footer} />;
}

export function GenerateLabelModal({ sale, mode, onClose }: GenerateLabelModalProps) {
  const detail = useSaleDetail(sale.id);
  const generator = useGenerateLabel(sale.id);
  return (
    <Modal
      open
      title={titleOf(mode, generator.label !== null)}
      subtitle={subtitleOf(sale, mode)}
      icon="arrowUpward"
      size="label"
      variant="dense"
      onClose={onClose}
      dismissible={!generator.isGenerating}
      footer={footerOf(detail, mode, { generator, onClose })}
    >
      {modalContentOf(detail, mode, generator)}
    </Modal>
  );
}
