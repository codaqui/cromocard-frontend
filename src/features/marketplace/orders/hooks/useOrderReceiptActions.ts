import { useState } from 'react';

import { toApiError } from '@/lib/api-error';

import { confirmReceiptTexts, reportProblemTexts } from '../orders.labels';
import { useConfirmReceipt, useReportProblem } from '../orders.queries';

type ReceiptDialog = 'confirm' | 'problem' | null;

type Finish = (notice: string) => void;

const HTTP_UNPROCESSABLE_ENTITY = 422;

function confirmErrorOf(error: unknown): string {
  const { status, message } = toApiError(error);
  return status === HTTP_UNPROCESSABLE_ENTITY ? message : confirmReceiptTexts.failure;
}

function useReceiptDialogs() {
  const [dialog, setDialog] = useState<ReceiptDialog>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const finish: Finish = (message) => {
    setDialog(null);
    setNotice(message);
  };
  return {
    dialog,
    notice,
    finish,
    openConfirm: () => setDialog('confirm'),
    openProblem: () => setDialog('problem'),
    closeDialog: () => setDialog(null),
    dismissNotice: () => setNotice(null),
  };
}

function useConfirmation(orderId: string, finish: Finish) {
  const mutation = useConfirmReceipt(orderId);
  return {
    confirm: () =>
      mutation.mutate(undefined, { onSuccess: () => finish(confirmReceiptTexts.success) }),
    isConfirming: mutation.isPending,
    confirmError: mutation.isError ? confirmErrorOf(mutation.error) : undefined,
    resetConfirmation: mutation.reset,
  };
}

function useProblemReport(orderId: string, finish: Finish) {
  const mutation = useReportProblem(orderId);
  return {
    report: (description: string) =>
      mutation.mutate(description, { onSuccess: () => finish(reportProblemTexts.success) }),
    isReporting: mutation.isPending,
    reportError: mutation.isError ? toApiError(mutation.error).message : undefined,
    resetReport: mutation.reset,
  };
}

export function useOrderReceiptActions(orderId: string) {
  const { finish, closeDialog, ...dialogs } = useReceiptDialogs();
  const { resetConfirmation, ...confirmation } = useConfirmation(orderId, finish);
  const { resetReport, ...problem } = useProblemReport(orderId, finish);
  const close = () => {
    closeDialog();
    resetConfirmation();
    resetReport();
  };
  return { ...dialogs, ...confirmation, ...problem, close };
}
