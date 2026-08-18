import { Skeleton } from '@/components/ui/Skeleton';
import { EmptyState } from '@/components/ui/EmptyState';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';
import styles from './AdminTable.module.css';

export interface AdminColumn<T> {
  key: string;
  title: ReactNode;
  render: (row: T) => ReactNode;
  className?: string;
}

interface AdminTableProps<T> {
  columns: AdminColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  loading?: boolean;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
}

export function AdminTable<T>({
  columns,
  rows,
  rowKey,
  loading,
  emptyTitle = 'Ничего не найдено',
  emptyDescription,
  emptyAction,
}: AdminTableProps<T>) {
  return (
    <div className={styles.tableWrap}>
      {loading ? (
        <div className={styles.loading}>
          {[0, 1, 2, 3, 4].map((key) => (
            <div key={key} className={styles.loadingRow}>
              {columns.map((column) => (
                <Skeleton key={column.key} height={20} />
              ))}
            </div>
          ))}
        </div>
      ) : rows.length ? (
        <div className={styles.scroll}>
          <table className={styles.table}>
            <thead>
              <tr>
                {columns.map((column) => (
                  <th key={column.key} className={cn(styles.th, column.className)}>
                    {column.title}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={rowKey(row)} className={styles.row}>
                  {columns.map((column) => (
                    <td key={column.key} className={cn(styles.td, column.className)}>
                      {column.render(row)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <EmptyState
          className={styles.empty}
          title={emptyTitle}
          description={emptyDescription}
          action={emptyAction}
        />
      )}
    </div>
  );
}