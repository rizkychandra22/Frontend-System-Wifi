import { useState, type ReactNode } from "react";
import { flexRender, type RowData, type SortingState } from "@tanstack/react-table";
import {
  getCoreRowModel,
  getFilteredRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useLegacyTable,
  type LegacyColumn,
  type LegacyColumnDef as ColumnDef,
} from "@tanstack/react-table/legacy";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { SearchKeyword } from "@/components/common/search-keyword";
import { Pagination, type PaginationLabels } from "@/components/common/pagination";

export type DataTableColumnDef<TData extends RowData, TValue = unknown> = ColumnDef<TData, TValue>;
export type DataTableColumn<TData extends RowData, TValue = unknown> = LegacyColumn<TData, TValue>;

export interface DataTablePaginationLabels extends PaginationLabels {
  noResults?: string;
}

interface DataTableToolbarProps {
  searchValue: string;
  onSearchChange: (value: string) => void;
  searchPlaceholder?: string;
  toolbarExtra?: ReactNode;
  mobileLayout?: "row" | "col";
  showSearch?: boolean;
}

export function DataTableToolbar({
  searchValue,
  onSearchChange,
  searchPlaceholder = "Cari data...",
  toolbarExtra,
  mobileLayout = "col",
  showSearch = true,
}: DataTableToolbarProps) {
  if (!showSearch && !toolbarExtra) return null;

  return (
    <div
      className={`flex ${mobileLayout === "row" ? "flex-row items-center flex-wrap sm:flex-nowrap" : "flex-col lg:flex-row items-stretch lg:items-center"} justify-between gap-3`}
    >
      {showSearch && (
        <SearchKeyword
          value={searchValue}
          onChange={onSearchChange}
          placeholder={searchPlaceholder}
        />
      )}
      {toolbarExtra && (
        <div className="flex w-full flex-row flex-wrap items-center gap-2 sm:flex-nowrap lg:w-auto">
          {toolbarExtra}
        </div>
      )}
    </div>
  );
}

export interface DataTableProps<TData extends RowData> {
  columns: ColumnDef<TData>[];
  data: TData[];
  searchPlaceholder?: string;
  showSearch?: boolean;
  toolbarExtra?: ReactNode;
  mobileLayout?: "row" | "col";
  paginationLabels?: DataTablePaginationLabels;
}

export function DataTable<TData extends RowData>({
  columns,
  data,
  searchPlaceholder = "Cari data...",
  showSearch = true,
  toolbarExtra,
  mobileLayout = "col",
  paginationLabels,
}: DataTableProps<TData>) {
  const [sorting, setSorting] = useState<SortingState>([]);
  const [globalFilter, setGlobalFilter] = useState("");

  const table = useLegacyTable<TData>({
    data,
    columns,
    state: { sorting, globalFilter },
    onSortingChange: setSorting,
    onGlobalFilterChange: setGlobalFilter,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getFilteredRowModel: getFilteredRowModel(),
    getPaginationRowModel: getPaginationRowModel(),
    initialState: { pagination: { pageIndex: 0, pageSize: 10 } },
  });

  return (
    <div className="space-y-4">
      <DataTableToolbar
        searchValue={globalFilter ?? ""}
        onSearchChange={setGlobalFilter}
        searchPlaceholder={searchPlaceholder}
        toolbarExtra={toolbarExtra}
        mobileLayout={mobileLayout}
        showSearch={showSearch}
      />

      <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
        <Table>
          <TableHeader>
            {table.getHeaderGroups().map((headerGroup) => (
              <TableRow key={headerGroup.id} className="bg-muted/50 hover:bg-muted/50">
                {headerGroup.headers.map((header) => (
                  <TableHead key={header.id} className="font-semibold text-foreground">
                    {header.isPlaceholder
                      ? null
                      : flexRender(header.column.columnDef.header, header.getContext())}
                  </TableHead>
                ))}
              </TableRow>
            ))}
          </TableHeader>
          <TableBody>
            {table.getRowModel().rows.length ? (
              table.getRowModel().rows.map((row) => (
                <TableRow key={row.id} data-state={row.getIsSelected() && "selected"}>
                  {row.getVisibleCells().map((cell) => (
                    <TableCell key={cell.id}>
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell
                  colSpan={columns.length}
                  className="h-24 text-center text-sm text-muted-foreground"
                >
                  {paginationLabels?.noResults ?? "Tidak ada data yang ditemukan."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination
        pageIndex={table.getState().pagination.pageIndex}
        pageSize={table.getState().pagination.pageSize}
        pageCount={table.getPageCount()}
        totalData={table.getFilteredRowModel().rows.length}
        labels={paginationLabels}
        className="px-1 py-1"
        onPageChange={(pageIndex) => table.setPageIndex(pageIndex)}
        onPageSizeChange={(pageSize) => table.setPageSize(pageSize)}
      />
    </div>
  );
}
