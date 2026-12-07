import { DataGrid } from '@heroui-pro/react';
import { Trans } from '@lingui/react/macro';
import { flexRender, Header, Row, Table as TableType } from '@tanstack/react-table';
import * as React from 'react';

/**
 * OrsunTech fork: renders a TanStack table through the HeroUI Pro `DataGrid` (React Aria grid: keyboard
 * navigation, sticky header, OrsunPay table look). TanStack still owns the state: sorting, filters, column
 * visibility and order, pagination and row selection keep working through the dashboard's own header and cell
 * renderers (sort buttons, select checkboxes, row actions), which this component only places in the grid.
 */
const NARROW_COLUMNS = new Set(['selection', 'select', '__drag_handle__']);

export function DataTableGrid<TData>({
    table,
    ariaLabel,
}: Readonly<{ table: TableType<TData>; ariaLabel?: string }>) {
    const headerGroups = table.getHeaderGroups();
    const leafHeaders = headerGroups[headerGroups.length - 1]?.headers ?? [];
    const headerById = new Map<string, Header<TData, unknown>>(leafHeaders.map(h => [h.column.id, h]));
    const rows = table.getRowModel().rows;

    const columns = table.getVisibleLeafColumns().map((column, index) => ({
        id: column.id,
        isRowHeader: index === 0,
        // The dashboard's checkbox and drag-handle columns stay narrow, as they were in the shadcn table.
        ...(NARROW_COLUMNS.has(column.id) ? { width: 48, minWidth: 48 } : {}),
        header: () => {
            const header = headerById.get(column.id);
            return header && !header.isPlaceholder
                ? flexRender(column.columnDef.header, header.getContext())
                : null;
        },
        cell: (row: Row<TData>) => {
            const cell = row.getVisibleCells().find(c => c.column.id === column.id);
            return cell ? flexRender(cell.column.columnDef.cell, cell.getContext()) : null;
        },
    }));

    return (
        <DataGrid
            aria-label={ariaLabel ?? 'Data table'}
            className="orsun-grid"
            data={rows}
            columns={columns}
            getRowId={(row: Row<TData>) => row.id}
            // Selection stays in TanStack: the dashboard's own select column renders the checkboxes.
            selectionMode="none"
            verticalAlign="middle"
            renderEmptyState={() => (
                <div className="py-8 text-center text-sm text-muted">
                    <Trans>No results</Trans>
                </div>
            )}
        />
    );
}
