import { useState } from "react";
import { useWifiPackages } from "@/hooks/use-wifi-packages";
import { Button } from "@/components/ui/button";
import { Plus } from "lucide-react";
import { Separator } from "@/components/ui/separator";
import { SearchKeyword } from "@/components/common/search-keyword";
import { WifiPackageTable } from "@/features/package/table";
import { WifiPackageActions, type ActionState } from "@/features/package/actions";

export default function WifiPackagesPage() {
  const {
    query: { data: services = [] },
  } = useWifiPackages();
  const [searchQuery, setSearchQuery] = useState("");
  const [actionState, setActionState] = useState<ActionState>({
    type: null,
    package: null,
  });

  const filteredServices = services.filter((svc) =>
    svc.name.toLowerCase().includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="space-y-4">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">Data Paket WiFi</h2>
          <p className="text-muted-foreground text-sm">Kelola paket layanan WiFi.</p>
        </div>
        <Separator className="bg-border/70" />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchKeyword
          placeholder="Cari nama paket..."
          value={searchQuery}
          onChange={setSearchQuery}
        />
        <Button
          size="sm"
          onClick={() => setActionState({ type: "add", package: null })}
          className="h-9 w-full shrink-0 rounded-md px-3.5 text-[13px] font-medium shadow-sm lg:w-40"
        >
          <Plus className="mr-1 h-3.5 w-3.5" />
          Tambah Paket
        </Button>
      </div>

      <WifiPackageTable
        packages={filteredServices}
        onEdit={(pkg) => setActionState({ type: "edit", package: pkg })}
        onDelete={(pkg) => setActionState({ type: "delete", package: pkg })}
      />

      <WifiPackageActions
        actionState={actionState}
        onClose={() => setActionState({ type: null, package: null })}
      />
    </div>
  );
}
