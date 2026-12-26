import { useMemo } from "react";
import { ArrowUpDown, Edit, Eye, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  type DataTableColumn,
  type DataTableColumnDef,
} from "@/components/common/data-table";
import type { Overtime } from "@/lib/api/overtime";
import { getUserData } from "@/lib/auth-utils";
import { formatShortDate, formatLocalTime } from "@/lib/date-utils";

interface OvertimeTableProps {
  overtimes: Overtime[];
  onView: (overtime: Overtime) => void;
  onEdit: (overtime: Overtime) => void;
  onDelete: (overtime: Overtime) => void;
}

export function OvertimeTable({ overtimes, onView, onEdit, onDelete }: OvertimeTableProps) {
  const isAdmin = getUserData()?.role?.toLowerCase() === "admin";

  const columns = useMemo<DataTableColumnDef<Overtime>[]>(
    () => [
      ...(isAdmin
        ? [
            {
              id: "employee",
              accessorFn: (overtime: Overtime) => overtime.user?.name || "-",
              header: ({ column }: { column: DataTableColumn<Overtime> }) => (
                <Button
                  variant="ghost"
                  className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
                  onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                  Karyawan <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              ),
              cell: ({ row }: { row: { original: Overtime } }) => (
                <span className="whitespace-nowrap text-sm font-medium text-foreground">
                  {row.original.user?.name || "-"}
                </span>
              ),
            },
          ]
        : []),
      {
        accessorKey: "date",
        header: ({ column }: { column: DataTableColumn<Overtime> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Tanggal <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: Overtime } }) => (
          <span className="whitespace-nowrap text-sm text-foreground">
            {formatShortDate(row.original.date)}
          </span>
        ),
      },
      {
        accessorKey: "title",
        header: ({ column }: { column: DataTableColumn<Overtime> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Pekerjaan <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: Overtime } }) => (
          <span className="block max-w-[240px] truncate text-sm font-medium text-foreground" title={row.original.title}>
            {row.original.title}
          </span>
        ),
      },
      {
        id: "time",
        accessorFn: (overtime: Overtime) => `${overtime.start_time} ${overtime.end_time}`,
        header: ({ column }: { column: DataTableColumn<Overtime> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Waktu <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: Overtime } }) => (
          <span className="whitespace-nowrap text-sm text-foreground">
            {formatLocalTime(row.original.start_time)} - {formatLocalTime(row.original.end_time)}
          </span>
        ),
      },
      ...(isAdmin
        ? [
            {
              accessorKey: "price",
              header: ({ column }: { column: DataTableColumn<Overtime> }) => (
                <Button
                  variant="ghost"
                  className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
                  onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                  Tarif <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              ),
              cell: ({ row }: { row: { original: Overtime } }) => (
                <span className="whitespace-nowrap text-sm font-medium text-foreground">
                  Rp {Math.round(row.original.price || 0).toLocaleString("id-ID")}
                </span>
              ),
            },
          ]
        : []),
      {
        id: "actions",
        header: () => <div className="text-right text-sm font-semibold">Aksi</div>,
        cell: ({ row }: { row: { original: Overtime } }) => {
          const overtime = row.original;
          return (
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 text-slate-500 hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800"
                onClick={() => onView(overtime)}
                title="Lihat Detail"
                aria-label={`Lihat lembur ${overtime.title}`}
              >
                <Eye className="h-4 w-4" />
              </Button>
              {isAdmin && (
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 text-blue-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950"
                  onClick={() => onEdit(overtime)}
                  title="Edit"
                  aria-label={`Edit lembur ${overtime.title}`}
                >
                  <Edit className="h-4 w-4" />
                </Button>
              )}
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onDelete(overtime)}
                title="Hapus"
                aria-label={`Hapus lembur ${overtime.title}`}
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            </div>
          );
        },
        enableSorting: false,
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  return (
    <DataTable
      columns={columns}
      data={overtimes}
      showSearch={false}
      paginationLabels={{ noResults: "Belum ada data lembur." }}
    />
  );
}
