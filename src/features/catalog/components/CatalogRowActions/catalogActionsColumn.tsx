import type { DataTableColumn } from '@/components/DataTable/DataTable';

import type { CatalogItemKind, CatalogItemRef } from '../../catalog.types';
import type { CatalogItemDialogs } from '../../hooks/useCatalogItemDialogs';
import { CatalogRowActions } from './CatalogRowActions';

type RowDialogs<T> = Pick<CatalogItemDialogs<T>, 'openEdit' | 'openDelete'> &
  Partial<Pick<CatalogItemDialogs<T>, 'openDuplicate'>>;

export interface CatalogActionsOptions<T> {
  nameOf: (row: T) => string;
  dialogs: RowDialogs<T>;
  canDuplicate?: (row: T) => boolean;
  isDraft?: (row: T) => boolean;
}

function duplicateActionOf<T>(row: T, options: CatalogActionsOptions<T>) {
  const { dialogs, canDuplicate } = options;
  if (!dialogs.openDuplicate || !canDuplicate?.(row)) return undefined;
  const openDuplicate = dialogs.openDuplicate;
  return () => openDuplicate(row);
}

function deletedRefOf<T extends { id: string }>(
  kind: CatalogItemKind,
  row: T,
  options: CatalogActionsOptions<T>,
): CatalogItemRef {
  return { kind, id: row.id, name: options.nameOf(row), isDraft: options.isDraft?.(row) };
}

export function catalogActionsColumn<T extends { id: string }>(
  kind: CatalogItemKind,
  options: CatalogActionsOptions<T>,
): DataTableColumn<T> {
  return {
    key: 'actions',
    header: 'Ações',
    render: (row) => (
      <CatalogRowActions
        name={options.nameOf(row)}
        onEdit={() => options.dialogs.openEdit(row)}
        onDuplicate={duplicateActionOf(row, options)}
        onDelete={() => options.dialogs.openDelete(deletedRefOf(kind, row, options))}
      />
    ),
  };
}
