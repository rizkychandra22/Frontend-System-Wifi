import { useState } from "react";
import { Plus, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { AllowanceActions, type AllowanceActionState } from "@/features/allowance/actions";
import { AllowanceTable } from "@/features/allowance/table";
import { useAllowances } from "@/hooks/use-allowances";
import { useUsers } from "@/hooks/use-users";
import { getUserData } from "@/lib/auth-utils";

export default function AllowancePage() {
  const isAdmin = getUserData()?.role?.toLowerCase() === "admin";
  const [selectedMonth, setSelectedMonth] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [actionState, setActionState] = useState<AllowanceActionState>({
    type: null,
    allowance: null,
  });

  const { data: allowances = [], isLoading } = useAllowances(selectedMonth);
  const { users } = useUsers();
  const employeeCount = users.filter((user) => user.role === "employee").length;
  const uniqueMonths = Array.from(new Set(allowances.map((item) => item.month))).sort((a, b) =>
    b.localeCompare(a),
  );

  const filteredAllowances = allowances.filter((item) => {
    const query = searchQuery.toLowerCase();
    const matchesSearch =
      item.title.toLowerCase().includes(query) ||
      (isAdmin && (item.user?.name?.toLowerCase().includes(query) ?? false)) ||
      (item.description?.toLowerCase().includes(query) ?? false);

    return matchesSearch && (selectedType === "all" || item.target_type === selectedType);
  });

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight text-foreground">
          {isAdmin ? "Data Tunjangan & Bonus" : "Data Tunjangan & Bonus Saya"}
        </h2>
        <p className="text-sm text-muted-foreground">
          {isAdmin
            ? "Kelola data tunjangan atau bonus karyawan."
            : "Daftar tunjangan dan bonus kinerja yang Anda terima."}
        </p>
      </div>

      <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="relative w-full lg:w-80">
          <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder={isAdmin ? "Cari tunjangan atau karyawan..." : "Cari tunjangan atau bonus..."}
            value={searchQuery}
            onChange={(event) => setSearchQuery(event.target.value)}
            className="h-8 rounded-lg border border-border/60 bg-muted/50 pl-9 text-[13px] shadow-none transition-colors focus:bg-background"
          />
        </div>

        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <div className="grid w-full grid-cols-2 gap-2 sm:w-auto">
            <Select value={selectedMonth} onValueChange={setSelectedMonth}>
              <SelectTrigger className="h-8 w-full rounded-lg border border-border/60 bg-muted/50 text-[13px] shadow-none">
                <SelectValue placeholder="Pilih Bulan" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Bulan</SelectItem>
                {uniqueMonths.map((month) => {
                  const [year, monthNumber] = month.split("-");
                  const label = new Date(Number(year), Number(monthNumber) - 1, 1).toLocaleDateString(
                    "id-ID",
                    { month: "long", year: "numeric" },
                  );
                  return (
                    <SelectItem key={month} value={month}>
                      {label}
                    </SelectItem>
                  );
                })}
              </SelectContent>
            </Select>

            <Select value={selectedType} onValueChange={setSelectedType}>
              <SelectTrigger className="h-8 w-full rounded-lg border border-border/60 bg-muted/50 text-[13px] shadow-none">
                <SelectValue placeholder="Semua Tipe" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">Semua Tipe</SelectItem>
                <SelectItem value="personal">Personal</SelectItem>
                <SelectItem value="global">Global</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {isAdmin && (
            <Button
              size="sm"
              onClick={() => setActionState({ type: "add", allowance: null })}
              className="h-8 w-full shrink-0 rounded-lg px-3.5 text-[13px] font-medium shadow-sm sm:w-auto"
            >
              <Plus className="mr-1 h-3.5 w-3.5" />
              Tambah Tunjangan
            </Button>
          )}
        </div>
      </div>

      {isLoading ? (
        <div className="flex h-40 items-center justify-center rounded-xl border bg-card text-sm text-muted-foreground">
          Memuat data tunjangan & bonus...
        </div>
      ) : (
        <AllowanceTable
          allowances={filteredAllowances}
          onView={(allowance) => setActionState({ type: "view", allowance })}
          onEdit={
            isAdmin ? (allowance) => setActionState({ type: "edit", allowance }) : undefined
          }
          onDelete={
            isAdmin ? (allowance) => setActionState({ type: "delete", allowance }) : undefined
          }
          isAdmin={isAdmin}
          employeeCount={employeeCount}
        />
      )}

      <AllowanceActions
        actionState={actionState}
        onClose={() => setActionState({ type: null, allowance: null })}
      />
    </div>
  );
}
