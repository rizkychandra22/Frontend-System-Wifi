import { useState } from "react";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SearchKeyword } from "@/components/common/search-keyword";
import { Separator } from "@/components/ui/separator";
import { OvertimeActions, type ActionState } from "@/features/overtime/actions";
import { OvertimeTable } from "@/features/overtime/table";
import { useOvertimes } from "@/hooks/use-overtimes";
import { getUserData } from "@/lib/auth-utils";

export default function OvertimePage() {
  const isAdmin = getUserData()?.role?.toLowerCase() === "admin";
  const { data: overtimes = [] } = useOvertimes();
  const [searchQuery, setSearchQuery] = useState("");
  const [actionState, setActionState] = useState<ActionState>({
    type: null,
    overtime: null,
  });

  const filteredOvertimes = overtimes.filter((overtime) => {
    const query = searchQuery.toLowerCase();
    const matchesTitle = overtime.title.toLowerCase().includes(query);
    const matchesEmployee =
      isAdmin && (overtime.user?.name?.toLowerCase().includes(query) ?? false);
    return matchesTitle || matchesEmployee;
  });

  return (
    <div className="space-y-4">
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            {isAdmin ? "Data Lembur" : "Pengajuan Lembur"}
          </h2>
          <p className="text-sm text-muted-foreground">
            {isAdmin
              ? "Kelola data pengajuan lembur karyawan."
              : "Ajukan form lembur dan lihat riwayat kerja lembur Anda."}
          </p>
        </div>
        <Separator className="bg-border/70" />
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <SearchKeyword
          placeholder={
            isAdmin ? "Cari pekerjaan atau nama karyawan..." : "Cari berdasarkan pekerjaan..."
          }
          value={searchQuery}
          onChange={setSearchQuery}
        />

        <Button
          size="sm"
          onClick={() => setActionState({ type: "add", overtime: null })}
          className="h-9 w-full shrink-0 rounded-md px-3.5 text-[13px] font-medium shadow-sm lg:w-40"
        >
          <Plus className="mr-1 h-3.5 w-3.5" />
          Buat Lembur
        </Button>
      </div>

      <OvertimeTable
        overtimes={filteredOvertimes}
        onView={(overtime) => setActionState({ type: "view", overtime })}
        onEdit={(overtime) => setActionState({ type: "edit", overtime })}
        onDelete={(overtime) => setActionState({ type: "delete", overtime })}
      />

      <OvertimeActions
        actionState={actionState}
        onClose={() => setActionState({ type: null, overtime: null })}
      />
    </div>
  );
}
