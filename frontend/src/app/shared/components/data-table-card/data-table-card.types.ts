import { STColumn } from '@delon/abc/st';

export type DataTableActionType = 'add' | 'import' | 'export' | 'refresh';

export type DataTableActionEmit = DataTableActionType | string;

export interface DataTableActionConfig {
  type: DataTableActionType | string;
  label?: string;
  icon?: string;
  primary?: boolean;
}

export type DataTableActionInput = DataTableActionType | DataTableActionConfig;

export const DATA_TABLE_ACTION_LABELS: Record<DataTableActionType, string> = {
  add: 'Add',
  import: 'Import',
  export: 'Export',
  refresh: 'Refresh',
};

export const DATA_TABLE_ACTION_ICONS: Record<DataTableActionType, string> = {
  add: 'plus',
  import: 'import',
  export: 'export',
  refresh: 'reload',
};

export function normalizeDataTableActions(
  actions: DataTableActionInput[],
): DataTableActionConfig[] {
  return actions.map((action) =>
    typeof action === 'string'
      ? { type: action }
      : {
          ...action,
          icon: action.icon,
        },
  );
}

export interface RowActionsColumnOptions<T> {
  onEdit: (item: T) => void;
  onDelete: (item: T) => void;
  deleteConfirmTitle: string;
  width?: string;
}

export function buildRowActionsColumn<T>(options: RowActionsColumnOptions<T>): STColumn {
  return {
    title: 'Actions',
    fixed: 'right',
    width: options.width ?? '100px',
    buttons: [
      {
        icon: 'edit',
        tooltip: 'Edit',
        click: (item: T) => options.onEdit(item),
      },
      {
        icon: 'delete',
        tooltip: 'Delete',
        className: 'text-error',
        pop: options.deleteConfirmTitle,
        click: (item: T) => options.onDelete(item),
      },
    ],
  };
}

const SORT_RENAME = { ascend: 'asc', descend: 'desc' } as const;

export interface SortableColumnOptions {
  /** Backend sort key; defaults to column index */
  sortKey?: string;
}

/** Wrap STColumn with remote sort config */
export function withSortable<T extends STColumn>(column: T, options?: SortableColumnOptions): T {
  const key = options?.sortKey ?? (column.index as string);

  return {
    ...column,
    sort: { key, reName: SORT_RENAME },
  };
}
