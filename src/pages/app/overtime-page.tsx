import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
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

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={
              isAdmin
                ? "Cari pekerjaan atau nama karyawan..."
                : "Cari berdasarkan pekerjaan..."
            }
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-8 rounded-lg border border-border/60 bg-muted/50 pl-9 text-[13px] shadow-none transition-colors focus:bg-background"
          />
        </div>

        <Button
          size="sm"
          onClick={() => setActionState({ type: "add", overtime: null })}
          className="h-8 w-full shrink-0 rounded-lg px-3.5 text-[13px] font-medium shadow-sm sm:w-auto"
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
