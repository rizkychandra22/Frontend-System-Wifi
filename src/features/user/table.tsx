import { useMemo } from "react";
import { Edit, Eye, ShieldAlert, Trash2, ArrowUpDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import { DataTable, type DataTableColumnDef } from "@/components/common/data-table";
import { type User } from "@/lib/api/users";

interface UserTableProps {
  users: User[];
  onView: (user: User) => void;
  onEdit: (user: User) => void;
  onResetIP: (user: User) => void;
  onDelete: (user: User) => void;
  isEmployeeView?: boolean;
}

export function UserTable({
  users,
  onView,
  onEdit,
  onResetIP,
  onDelete,
  isEmployeeView = false,
}: UserTableProps) {
  const columns = useMemo<DataTableColumnDef<User>[]>(() => {
    const sortableHeader = (label: string) =>
      ({ column }: { column: { toggleSorting: (desc?: boolean) => void; getIsSorted: () => false | "asc" | "desc" } }) => (
        <Button
          type="button"
          variant="ghost"
          onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          className="-ml-4 font-semibold hover:bg-transparent hover:text-primary"
        >
          {label}
          <ArrowUpDown className="ml-2 h-4 w-4" />
        </Button>
      );

    const userColumns: DataTableColumnDef<User>[] = [
      {
        accessorKey: "name",
        header: sortableHeader("Nama"),
        cell: ({ row }) => <span className="font-medium">{row.original.name}</span>,
      },
      { accessorKey: "phone", header: sortableHeader("No. Telp") },
    ];

    if (!isEmployeeView) {
      userColumns.push({
        id: "device_status",
        accessorFn: (user) => (user.device_id ? "Terkunci" : "Bebas"),
        header: sortableHeader("Perangkat"),
        cell: ({ row }) =>
          row.original.device_id ? (
            <span className="rounded-full bg-green-100 px-2 py-1 text-xs font-semibold text-green-600 dark:bg-green-900/30 dark:text-green-400">
              Terkunci
            </span>
          ) : (
            <span className="rounded-full bg-muted px-2 py-1 text-xs font-medium text-muted-foreground">
              Bebas
            </span>
          ),
      });
    }

    userColumns.push({ accessorKey: "address", header: sortableHeader("Alamat") });

    if (!isEmployeeView) {
      userColumns.push({
        id: "registered_by",
        accessorFn: (user) =>
          user.registered_by
            ? `${user.registered_by.role === "admin" ? "Admin" : "Karyawan"} - ${user.registered_by.name}`
            : "-",
        header: sortableHeader("Didaftarkan Oleh"),
        cell: ({ row }) => {
          const registeredBy = row.original.registered_by;
          return registeredBy
            ? `${registeredBy.role === "admin" ? "Admin" : "Karyawan"} - ${registeredBy.name}`
            : "-";
        },
      });
    }

    userColumns.push({
      id: "actions",
      header: () => <div className="text-right">Aksi</div>,
      cell: ({ row }) => {
        const user = row.original;
        return (
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 text-slate-500 hover:bg-slate-50 hover:text-slate-600 dark:hover:bg-slate-800"
              onClick={() => onView(user)}
              title="Lihat Data"
              aria-label={`Lihat data ${user.name}`}
            >
              <Eye className="h-4 w-4" />
            </Button>
            <Button
              variant="outline"
              size="icon"
              className="h-8 w-8 text-blue-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950"
              onClick={() => onEdit(user)}
              title="Edit"
              aria-label={`Edit ${user.name}`}
            >
              <Edit className="h-4 w-4" />
            </Button>
            {!isEmployeeView && (
              <>
                {user.role === "employee" && (
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 text-amber-500 hover:bg-amber-50 hover:text-amber-600 dark:hover:bg-amber-950"
                    onClick={() => onResetIP(user)}
                    title="Reset Perangkat"
                    aria-label={`Reset perangkat ${user.name}`}
                    disabled={!user.device_id}
                  >
                    <ShieldAlert className="h-4 w-4" />
                  </Button>
                )}
                <Button
                  variant="outline"
                  size="icon"
                  className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                  onClick={() => onDelete(user)}
                  title="Hapus"
                  aria-label={`Hapus ${user.name}`}
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </>
            )}
          </div>
        );
      },
      enableSorting: false,
    });

    return userColumns;
  }, [isEmployeeView, onDelete, onEdit, onResetIP, onView]);

  return (
    <DataTable
      columns={columns}
      data={users}
      showSearch={false}
      paginationLabels={{ noResults: "Tidak ada data pengguna." }}
    />
  );
}
