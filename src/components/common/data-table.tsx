import { useMemo, useState, type ReactNode } from "react";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Pagination, type PaginationLabels } from "@/components/common/pagination";
import { SearchKeyword } from "@/components/common/search-keyword";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export interface DataTableColumnDef<TData> {
  id: string;
  header: ReactNode;
  accessor?: (row: TData) => unknown;
  cell?: (row: TData, index: number) => ReactNode;
  sortValue?: (row: TData) => string | number | Date | null | undefined;
  searchable?: boolean;
  className?: string;
}

export interface DataTablePaginationLabels extends PaginationLabels {
  noResults?: string;
}

export interface DataTableProps<TData> {
  columns: DataTableColumnDef<TData>[];
  data: TData[];
  getRowId?: (row: TData, index: number) => string | number;
  searchPlaceholder?: string;
  searchValue?: (row: TData) => string;
  toolbarExtra?: ReactNode;
  mobileLayout?: "row" | "col";
  pageSizeOptions?: number[];
  paginationLabels?: DataTablePaginationLabels;
}

function compareValues(left: unknown, right: unknown): number {
  if (left instanceof Date && right instanceof Date) return left.getTime() - right.getTime();
  if (typeof left === "number" && typeof right === "number") return left - right;
  return String(left ?? "").localeCompare(String(right ?? ""), "id", {
    numeric: true,
    sensitivity: "base",
  });
}

export function DataTable<TData>({
  columns,
  data,
  getRowId,
  searchPlaceholder = "Cari data...",
  searchValue,
  toolbarExtra,
  mobileLayout = "col",
  pageSizeOptions,
  paginationLabels,
}: DataTableProps<TData>) {
  const [query, setQuery] = useState("");
  const [sort, setSort] = useState<{ id: string; desc: boolean } | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [pageSize, setPageSize] = useState(10);

  const filteredRows = useMemo(() => {
    const normalizedQuery = query.trim().toLocaleLowerCase("id");
    const rows = normalizedQuery
      ? data.filter((row) => {
          const text = searchValue
            ? searchValue(row)
            : columns
                .filter((column) => column.searchable !== false)
                .map((column) => {
                  const value = column.accessor?.(row);
                  return value == null ? "" : String(value);
                })
                .join(" ");
          return text.toLocaleLowerCase("id").includes(normalizedQuery);
        })
      : [...data];

    if (!sort) return rows;
    const column = columns.find((item) => item.id === sort.id);
    if (!column) return rows;
    return [...rows].sort((left, right) => {
      const leftValue = column.sortValue?.(left) ?? column.accessor?.(left);
      const rightValue = column.sortValue?.(right) ?? column.accessor?.(right);
      const result = compareValues(leftValue, rightValue);
      return sort.desc ? -result : result;
    });
  }, [columns, data, query, searchValue, sort]);

  const pageCount = Math.ceil(filteredRows.length / pageSize);
  const visibleRows = filteredRows.slice(pageIndex * pageSize, (pageIndex + 1) * pageSize);

  const updateQuery = (value: string) => {
    setQuery(value);
    setPageIndex(0);
  };

  const updatePageSize = (value: number) => {
    setPageSize(value);
    setPageIndex(0);
  };

  return (
    <div className="space-y-4">
      <div
        className={cn(
          "flex justify-between gap-3",
          mobileLayout === "row"
            ? "flex-row flex-wrap items-center sm:flex-nowrap"
            : "flex-col items-stretch lg:flex-row lg:items-center",
        )}
      >
        <SearchKeyword value={query} onChange={updateQuery} placeholder={searchPlaceholder} />
        {toolbarExtra && (
          <div className="flex w-full flex-row flex-wrap items-center gap-2 lg:w-auto sm:flex-nowrap">
            {toolbarExtra}
          </div>
        )}
      </div>

      <div className="overflow-hidden rounded-lg border bg-card shadow-sm">
        <Table>
          <TableHeader>
            <TableRow>
              {columns.map((column) => {
                const sorted = sort?.id === column.id;
                return (
                  <TableHead key={column.id} className={column.className}>
                    {column.sortValue || column.accessor ? (
                      <Button
                        type="button"
                        variant="ghost"
                        className="h-auto p-0 font-medium text-muted-foreground hover:bg-transparent hover:text-foreground"
                        onClick={() => {
                          setSort((current) =>
                            current?.id === column.id
                              ? { id: column.id, desc: !current.desc }
                              : { id: column.id, desc: false },
                          );
                          setPageIndex(0);
                        }}
                      >
                        {column.header}
                        {sorted ? (
                          sort.desc ? <ArrowDown className="ml-1 h-3.5 w-3.5" /> : <ArrowUp className="ml-1 h-3.5 w-3.5" />
                        ) : (
                          <ArrowUpDown className="ml-1 h-3.5 w-3.5 opacity-50" />
                        )}
                      </Button>
                    ) : (
                      column.header
                    )}
                  </TableHead>
                );
              })}
            </TableRow>
          </TableHeader>
          <TableBody>
            {visibleRows.length ? (
              visibleRows.map((row, rowIndex) => (
                <TableRow key={getRowId?.(row, rowIndex) ?? pageIndex * pageSize + rowIndex}>
                  {columns.map((column) => (
                    <TableCell key={column.id} className={column.className}>
                      {column.cell
                        ? column.cell(row, pageIndex * pageSize + rowIndex)
                        : String(column.accessor?.(row) ?? "-")}
                    </TableCell>
                  ))}
                </TableRow>
              ))
            ) : (
              <TableRow>
                <TableCell colSpan={Math.max(columns.length, 1)} className="h-24 text-center text-sm text-muted-foreground">
                  {paginationLabels?.noResults ?? "Tidak ada data yang ditemukan."}
                </TableCell>
              </TableRow>
            )}
          </TableBody>
        </Table>
      </div>

      <Pagination
        pageIndex={pageIndex}
        pageSize={pageSize}
        pageCount={pageCount}
        totalData={filteredRows.length}
        pageSizeOptions={pageSizeOptions}
        labels={paginationLabels}
        className="px-1 py-1"
        onPageChange={setPageIndex}
        onPageSizeChange={updatePageSize}
      />
    </div>
  );
}
