import {
    useReactTable,
    getCoreRowModel,
    getSortedRowModel,
    getFilteredRowModel,
    getPaginationRowModel,
    flexRender,
    type ColumnDef,
    type SortingState,
    type ColumnFiltersState,
    type RowSelectionState,
    type VisibilityState,
} from "@tanstack/react-table";
import { useState } from "react";

// ─── Iconos inline ────────────────────────────────────────────────────────────

const IconSort = () => (
    <svg className="w-3.5 h-3.5 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16V4m0 0L3 8m4-4l4 4m6 0v12m0 0l4-4m-4 4l-4-4" />
    </svg>
);
const IconSortAsc = () => (
    <svg className="w-3.5 h-3.5 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h6m4 0l4-4m0 0l4 4m-4-4v12" />
    </svg>
);
const IconSortDesc = () => (
    <svg className="w-3.5 h-3.5 text-gray-900" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 4h13M3 8h9m-9 4h9m5-4v12m0 0l-4-4m4 4l4-4" />
    </svg>
);
const IconSearch = () => (
    <svg className="w-4 h-4 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
    </svg>
);
const IconChevronLeft = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
    </svg>
);
const IconChevronRight = () => (
    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
    </svg>
);

// ─── Props ────────────────────────────────────────────────────────────────────

interface DataTableProps<TData> {
    data: TData[];
    columns: ColumnDef<TData, any>[];
    searchPlaceholder?: string;
    pageSize?: number;
    onSelectionChange?: (rows: TData[]) => void;
    initialVisibility?: VisibilityState;
}

// ─── Componente ───────────────────────────────────────────────────────────────

export default function DataTable<TData>({
    data,
    columns,
    searchPlaceholder = "Buscar...",
    pageSize = 10,
    onSelectionChange,
    initialVisibility = {},
}: DataTableProps<TData>) {
    const [sorting, setSorting] = useState<SortingState>([]);
    const [columnFilters, setColumnFilters] = useState<ColumnFiltersState>([]);
    const [globalFilter, setGlobalFilter] = useState("");
    const [rowSelection, setRowSelection] = useState<RowSelectionState>({});
    const [columnVisibility, setColumnVisibility] = useState<VisibilityState>(initialVisibility);

    // Columna de selección — se prepend automáticamente
    const selectionColumn: ColumnDef<TData, any> = {
        id: "_select",
        header: ({ table }) => (
            <input
                type="checkbox"
                checked={table.getIsAllPageRowsSelected()}
                ref={(el) => {
                    if (el) el.indeterminate = table.getIsSomePageRowsSelected();
                }}
                onChange={table.getToggleAllPageRowsSelectedHandler()}
                className="rounded border-gray-300 text-gray-900 cursor-pointer"
            />
        ),
        cell: ({ row }) => (
            <input
                type="checkbox"
                checked={row.getIsSelected()}
                disabled={!row.getCanSelect()}
                onChange={row.getToggleSelectedHandler()}
                className="rounded border-gray-300 text-gray-900 cursor-pointer"
            />
        ),
        size: 40,
        enableSorting: false,
    };

    const table = useReactTable({
        data,
        columns: [selectionColumn, ...columns],
        state: { sorting, columnFilters, globalFilter, rowSelection, columnVisibility },
        onSortingChange: setSorting,
        onColumnFiltersChange: setColumnFilters,
        onGlobalFilterChange: setGlobalFilter,
        onColumnVisibilityChange: setColumnVisibility,
        onRowSelectionChange: (updater) => {
            const next = typeof updater === "function" ? updater(rowSelection) : updater;
            setRowSelection(next);
            if (onSelectionChange) {
                const selectedRows = Object.keys(next)
                    .filter((k) => next[k])
                    .map((k) => data[Number(k)]);
                onSelectionChange(selectedRows);
            }
        },
        enableRowSelection: true,
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
        getFilteredRowModel: getFilteredRowModel(),
        getPaginationRowModel: getPaginationRowModel(),
        initialState: { pagination: { pageSize } },
    });

    const selectedCount = Object.values(rowSelection).filter(Boolean).length;

    return (
        <div className="flex flex-col gap-3">

            {/* ── Toolbar ─────────────────────────────────────────────────── */}
            <div className="flex items-center justify-between gap-3">
                {/* Búsqueda global */}
                <div className="relative flex items-center">
                    <span className="absolute left-3"><IconSearch /></span>
                    <input
                        value={globalFilter}
                        onChange={(e) => setGlobalFilter(e.target.value)}
                        placeholder={searchPlaceholder}
                        className="h-9 pl-9 pr-3 rounded-lg border border-gray-200 bg-white text-sm
                       outline-none focus:border-gray-400 focus:ring-2 focus:ring-gray-100
                       placeholder:text-gray-400 w-64"
                    />
                </div>

                {/* Badge de seleccionados */}
                {selectedCount > 0 && (
                    <span className="text-xs font-medium text-gray-500 bg-gray-100 px-2.5 py-1 rounded-full">
                        {selectedCount} seleccionado{selectedCount > 1 ? "s" : ""}
                    </span>
                )}
            </div>

            {/* ── Tabla ───────────────────────────────────────────────────── */}
            <div className="rounded-xl border border-gray-100 bg-white overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-sm">

                        {/* Head */}
                        <thead className="bg-gray-50 border-b border-gray-100">
                            {table.getHeaderGroups().map((hg) => (
                                <tr key={hg.id}>
                                    {hg.headers.map((header) => (
                                        <th
                                            key={header.id}
                                            style={{ width: header.getSize() !== 150 ? header.getSize() : undefined }}
                                            className="px-4 py-2.5 text-left text-xs font-medium text-gray-500 whitespace-nowrap"
                                        >
                                            {header.isPlaceholder ? null : (
                                                <div className="flex flex-col gap-1.5">
                                                    {/* Label + sort */}
                                                    <button
                                                        onClick={header.column.getToggleSortingHandler()}
                                                        disabled={!header.column.getCanSort()}
                                                        className={`flex items-center gap-1.5 ${header.column.getCanSort()
                                                            ? "cursor-pointer hover:text-gray-900"
                                                            : "cursor-default"
                                                            }`}
                                                    >
                                                        {flexRender(header.column.columnDef.header, header.getContext())}
                                                        {header.column.getCanSort() && (
                                                            header.column.getIsSorted() === "asc" ? <IconSortAsc /> :
                                                                header.column.getIsSorted() === "desc" ? <IconSortDesc /> :
                                                                    <IconSort />
                                                        )}
                                                    </button>

                                                    {/* Filtro por columna */}
                                                    {header.column.getCanFilter() && (
                                                        <input
                                                            value={(header.column.getFilterValue() as string) ?? ""}
                                                            onChange={(e) => header.column.setFilterValue(e.target.value)}
                                                            placeholder="Filtrar..."
                                                            className="h-6 px-2 rounded border border-gray-200 text-xs font-normal
                                         outline-none focus:border-gray-400 bg-white w-full"
                                                        />
                                                    )}
                                                </div>
                                            )}
                                        </th>
                                    ))}
                                </tr>
                            ))}
                        </thead>

                        {/* Body */}
                        <tbody className="divide-y divide-gray-50">
                            {table.getRowModel().rows.length === 0 ? (
                                <tr>
                                    <td
                                        colSpan={columns.length + 1}
                                        className="px-4 py-12 text-center text-sm text-gray-400"
                                    >
                                        No hay resultados
                                    </td>
                                </tr>
                            ) : (
                                table.getRowModel().rows.map((row) => (
                                    <tr
                                        key={row.id}
                                        className={`transition-colors ${row.getIsSelected()
                                            ? "bg-gray-50"
                                            : "hover:bg-gray-50/60"
                                            }`}
                                    >
                                        {row.getVisibleCells().map((cell) => (
                                            <td key={cell.id} className="px-4 py-3 text-gray-700 whitespace-nowrap">
                                                {flexRender(cell.column.columnDef.cell, cell.getContext())}
                                            </td>
                                        ))}
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>

                {/* ── Paginación ──────────────────────────────────────────── */}
                <div className="flex items-center justify-between px-4 py-3 border-t border-gray-100 bg-white">
                    {/* Info */}
                    <p className="text-xs text-gray-400">
                        Página{" "}
                        <span className="font-medium text-gray-700">
                            {table.getState().pagination.pageIndex + 1}
                        </span>{" "}
                        de{" "}
                        <span className="font-medium text-gray-700">
                            {table.getPageCount()}
                        </span>
                        {" · "}
                        <span className="font-medium text-gray-700">
                            {table.getFilteredRowModel().rows.length}
                        </span>{" "}
                        registros
                    </p>

                    <div className="flex items-center gap-2">
                        {/* Rows per page */}
                        <select
                            value={table.getState().pagination.pageSize}
                            onChange={(e) => table.setPageSize(Number(e.target.value))}
                            className="h-7 px-2 rounded border border-gray-200 text-xs text-gray-600
                         outline-none focus:border-gray-400 bg-white cursor-pointer"
                        >
                            {[5, 10, 20, 50].map((n) => (
                                <option key={n} value={n}>{n} / pág.</option>
                            ))}
                        </select>

                        {/* Botones */}
                        <div className="flex items-center gap-1">
                            <button
                                onClick={() => table.previousPage()}
                                disabled={!table.getCanPreviousPage()}
                                className="p-1.5 rounded-md border border-gray-200 text-gray-500
                           hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed
                           transition-colors"
                            >
                                <IconChevronLeft />
                            </button>
                            <button
                                onClick={() => table.nextPage()}
                                disabled={!table.getCanNextPage()}
                                className="p-1.5 rounded-md border border-gray-200 text-gray-500
                           hover:bg-gray-50 disabled:opacity-40 disabled:cursor-not-allowed
                           transition-colors"
                            >
                                <IconChevronRight />
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
}