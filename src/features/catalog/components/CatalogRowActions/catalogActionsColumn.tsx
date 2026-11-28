import type { DataTableColumn } from '@/components/DataTable/DataTable';

import type { CatalogItemKind } from '../../catalog.types';
import type { CatalogItemDialogs } from '../../hooks/useCatalogItemDialogs';
import { CatalogRowActions } from './CatalogRowActions';

type RowDialogs<T> = Pick<CatalogItemDialogs<T>, 'openEdit' | 'openDelete'>;

export function catalogActionsColumn<T extends { id: string }>(
  kind: CatalogItemKind,
  nameOf: (row: T) => string,
  dialogs: RowDialogs<T>,
): DataTableColumn<T> {
  return {
    key: 'actions',
    header: 'Ações',
    render: (row) => (
      <CatalogRowActions
        name={nameOf(row)}
        onEdit={() => dialogs.openEdit(row)}
        onDelete={() => dialogs.openDelete({ kind, id: row.id, name: nameOf(row) })}
      />
    ),
  };
}
