import { useMemo } from "react";
import { ArrowUpDown, Edit, Eye, Link2Off, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  type DataTableColumn,
  type DataTableColumnDef,
} from "@/components/common/data-table";
import { type User } from "@/lib/api/users";

interface EmployeeTableProps {
  employees: User[];
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onResetIP: (user: User) => void;
  onDelete: (user: User) => void;
}

export function EmployeeTable({
  employees,
  onView,
  onEdit,
  onResetIP,
  onDelete,
}: EmployeeTableProps) {
  const columns = useMemo<DataTableColumnDef<User>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }: { column: DataTableColumn<User> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Nama <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: User } }) => (
          <span className="text-sm font-medium text-foreground">{row.original.name}</span>
        ),
      },
      {
        accessorKey: "phone",
        header: ({ column }: { column: DataTableColumn<User> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            No. Telp <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: User } }) => (
          <span className="text-sm font-medium text-foreground">{row.original.phone}</span>
        ),
      },
      {
        id: "device_status",
        accessorFn: (user) => (user.device_id ? "Terkunci" : "Bebas"),
        header: ({ column }: { column: DataTableColumn<User> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Perangkat <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: User } }) =>
          row.original.device_id ? (
            <span className="inline-flex whitespace-nowrap rounded-full bg-green-100 px-2.5 py-1 text-xs font-semibold text-green-700 dark:bg-green-900/30 dark:text-green-400">
              Terkunci
            </span>
          ) : (
            <span className="inline-flex whitespace-nowrap rounded-full bg-muted px-2.5 py-1 text-xs font-semibold text-muted-foreground">
              Bebas
            </span>
          ),
      },
      {
        accessorKey: "address",
        header: ({ column }: { column: DataTableColumn<User> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Alamat <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: User } }) => (
          <span className="text-sm text-foreground">{row.original.address || "-"}</span>
        ),
      },
      {
        id: "registered_by",
        accessorFn: (user) =>
          user.registered_by
            ? `${user.registered_by.role === "admin" ? "Admin" : "Karyawan"} - ${user.registered_by.name}`
            : "-",
        header: ({ column }: { column: DataTableColumn<User> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Didaftarkan Oleh <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: User } }) => {
          const registeredBy = row.original.registered_by;
          return (
            <span className="text-sm text-foreground">
              {registeredBy
                ? `${registeredBy.role === "admin" ? "Admin" : "Karyawan"} - ${registeredBy.name}`
                : "-"}
            </span>
          );
        },
      },
      {
        id: "actions",
        header: () => <div className="text-right text-sm font-semibold">Aksi</div>,
        cell: ({ row }: { row: { original: User } }) => {
          const employee = row.original;
          return (
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 text-slate-500 hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800"
                onClick={() => onView(employee)}
                title="Lihat Data"
                aria-label={`Lihat data ${employee.name}`}
              >
                <Eye className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 text-blue-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950"
                onClick={() => onEdit(employee)}
                title="Edit"
                aria-label={`Edit ${employee.name}`}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 text-amber-500 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950"
                onClick={() => onResetIP(employee)}
                title="Reset Perangkat"
                aria-label={`Reset perangkat ${employee.name}`}
                disabled={!employee.device_id}
              >
                <Link2Off className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onDelete(employee)}
                title="Hapus"
                aria-label={`Hapus ${employee.name}`}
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
      data={employees}
      showSearch={false}
      paginationLabels={{ noResults: "Tidak ada data karyawan." }}
    />
  );
}
