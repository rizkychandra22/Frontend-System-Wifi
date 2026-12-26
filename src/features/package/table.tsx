import { useMemo } from "react";
import { ArrowUpDown, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  DataTable,
  type DataTableColumn,
  type DataTableColumnDef,
} from "@/components/common/data-table";
import type { WifiPackage } from "@/lib/api/wifi_package";

interface WifiPackageTableProps {
  packages: WifiPackage[];
  onEdit: (pkg: WifiPackage) => void;
  onDelete: (pkg: WifiPackage) => void;
}

export function WifiPackageTable({ packages, onEdit, onDelete }: WifiPackageTableProps) {
  const columns = useMemo<DataTableColumnDef<WifiPackage>[]>(
    () => [
      {
        accessorKey: "name",
        header: ({ column }: { column: DataTableColumn<WifiPackage> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Nama Paket <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: WifiPackage } }) => (
          <span className="text-sm font-medium text-foreground">{row.original.name}</span>
        ),
      },
      {
        accessorKey: "price",
        header: ({ column }: { column: DataTableColumn<WifiPackage> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Harga <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: WifiPackage } }) => (
          <span className="whitespace-nowrap text-sm font-medium text-foreground">
            Rp {row.original.price.toLocaleString("id-ID")}
          </span>
        ),
      },
      {
        id: "actions",
        header: () => <div className="text-right text-sm font-semibold">Aksi</div>,
        cell: ({ row }: { row: { original: WifiPackage } }) => {
          const pkg = row.original;
          return (
            <div className="flex justify-end gap-2">
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 text-blue-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950"
                onClick={() => onEdit(pkg)}
                title="Edit"
                aria-label={`Edit paket ${pkg.name}`}
              >
                <Edit className="h-4 w-4" />
              </Button>
              <Button
                variant="outline"
                size="icon"
                className="h-8 w-8 text-destructive hover:bg-destructive/10 hover:text-destructive"
                onClick={() => onDelete(pkg)}
                title="Hapus"
                aria-label={`Hapus paket ${pkg.name}`}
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
      data={packages}
      showSearch={false}
      paginationLabels={{ noResults: "Belum ada paket WiFi yang ditambahkan." }}
    />
  );
}
