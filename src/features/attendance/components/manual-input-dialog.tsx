import { useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useCreateManualAttendance } from "@/features/attendance/hooks/use-attendance";
import { useUsers } from "@/features/user/hooks/use-users";
import type { CreateManualAttendanceInput } from "@/lib/api/attendance";

interface ManualAttendanceFormData {
  userId: string;
  date: string;
  clockIn: string;
  clockOut: string;
  status: "Hadir" | "Proses" | "Izin";
  notes: string;
}

interface ManualAttendanceDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

function getJakartaDate(): string {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Jakarta",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const part = (type: Intl.DateTimeFormatPartTypes) =>
    parts.find((item) => item.type === type)?.value ?? "";

  return `${part("year")}-${part("month")}-${part("day")}`;
}

function getEmptyForm(): ManualAttendanceFormData {
  return {
    userId: "",
    date: getJakartaDate(),
    clockIn: "08:00",
    clockOut: "17:00",
    status: "Hadir",
    notes: "",
  };
}

export function ManualAttendanceDialog({ open, onOpenChange }: ManualAttendanceDialogProps) {
  const { users, isLoading: isLoadingUsers, errorMessage: usersError } = useUsers(true);
  const createMutation = useCreateManualAttendance();
  const [formData, setFormData] = useState<ManualAttendanceFormData>(getEmptyForm);
  const [validationError, setValidationError] = useState("");
  const employees = users
    .filter((user) => user.role === "employee")
    .sort((a, b) => a.name.localeCompare(b.name, "id"));

  const handleOpenChange = (nextOpen: boolean) => {
    if (createMutation.isPending) return;
    if (nextOpen) {
      setFormData(getEmptyForm());
      setValidationError("");
    }
    onOpenChange(nextOpen);
  };

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setValidationError("");

    if (!formData.userId) {
      setValidationError("Pilih karyawan terlebih dahulu.");
      return;
    }
    if (!formData.date) {
      setValidationError("Tanggal absensi wajib diisi.");
      return;
    }
    if (formData.clockOut && !formData.clockIn) {
      setValidationError("Jam keluar tidak bisa diisi tanpa jam masuk.");
      return;
    }
    if (formData.clockIn && formData.clockOut && formData.clockOut <= formData.clockIn) {
      setValidationError("Jam keluar harus setelah jam masuk.");
      return;
    }
    if (formData.status === "Hadir" && (!formData.clockIn || !formData.clockOut)) {
      setValidationError("Status Hadir memerlukan jam masuk dan jam keluar.");
      return;
    }
    if (formData.status === "Proses" && (!formData.clockIn || formData.clockOut)) {
      setValidationError("Status Proses memerlukan jam masuk tanpa jam keluar.");
      return;
    }

    const payload: CreateManualAttendanceInput = {
      user_id: Number(formData.userId),
      date: formData.date,
      ...(formData.clockIn ? { clock_in: formData.clockIn } : {}),
      ...(formData.clockOut ? { clock_out: formData.clockOut } : {}),
      status: formData.status,
      ...(formData.notes.trim() ? { notes: formData.notes.trim() } : {}),
    };

    createMutation.mutate(payload, {
      onSuccess: () => onOpenChange(false),
    });
  };

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
      <DialogContent className="max-w-lg w-[95%] sm:w-full max-h-[90vh] overflow-y-auto no-scrollbar">
        <DialogHeader>
          <DialogTitle>Input Absensi Manual</DialogTitle>
          <DialogDescription>
            Catat absensi karyawan untuk hari ini atau tanggal sebelumnya. Grade dihitung otomatis
            dari jam masuk.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4 py-1">
          <div className="space-y-1.5">
            <Label htmlFor="manual-attendance-employee">Karyawan</Label>
            <Select
              value={formData.userId}
              onValueChange={(userId) => setFormData((current) => ({ ...current, userId }))}
              disabled={isLoadingUsers || employees.length === 0}
            >
              <SelectTrigger id="manual-attendance-employee" className="h-10">
                <SelectValue
                  placeholder={isLoadingUsers ? "Memuat karyawan..." : "Pilih karyawan"}
                />
              </SelectTrigger>
              <SelectContent>
                {employees.map((employee) => (
                  <SelectItem key={employee.id} value={employee.id.toString()}>
                    {employee.name} ({employee.phone})
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {usersError && <p className="text-xs text-destructive">{usersError}</p>}
            {!isLoadingUsers && !usersError && employees.length === 0 && (
              <p className="text-xs text-muted-foreground">Belum ada data karyawan.</p>
            )}
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="manual-attendance-date">Tanggal Absensi</Label>
            <Input
              id="manual-attendance-date"
              type="date"
              value={formData.date}
              max={getJakartaDate()}
              onChange={(event) =>
                setFormData((current) => ({ ...current, date: event.target.value }))
              }
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <Label htmlFor="manual-attendance-clock-in">Jam Masuk</Label>
              <Input
                id="manual-attendance-clock-in"
                type="time"
                value={formData.clockIn}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, clockIn: event.target.value }))
                }
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="manual-attendance-clock-out">Jam Keluar</Label>
              <Input
                id="manual-attendance-clock-out"
                type="time"
                value={formData.clockOut}
                onChange={(event) =>
                  setFormData((current) => ({ ...current, clockOut: event.target.value }))
                }
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="manual-attendance-status">Status</Label>
            <Select
              value={formData.status}
              onValueChange={(status) =>
                setFormData((current) => ({
                  ...current,
                  status: status as ManualAttendanceFormData["status"],
                }))
              }
            >
              <SelectTrigger id="manual-attendance-status" className="h-10">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="Hadir">Hadir</SelectItem>
                <SelectItem value="Proses">Proses</SelectItem>
                <SelectItem value="Izin">Izin</SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="manual-attendance-notes">Keterangan / Catatan</Label>
            <Textarea
              id="manual-attendance-notes"
              placeholder="Contoh: Absen dicatat manual karena kendala perangkat"
              value={formData.notes}
              onChange={(event) =>
                setFormData((current) => ({ ...current, notes: event.target.value }))
              }
              rows={3}
              className="resize-none"
            />
          </div>

          {validationError && (
            <p
              role="alert"
              className="rounded-lg bg-destructive/10 px-3 py-2 text-sm text-destructive"
            >
              {validationError}
            </p>
          )}

          <DialogFooter className="flex-row justify-end gap-2 pt-1 sm:space-x-0">
            <Button
              type="button"
              variant="outline"
              disabled={createMutation.isPending}
              onClick={() => handleOpenChange(false)}
              className="h-8 rounded-lg px-3 text-xs"
            >
              Batal
            </Button>
            <Button
              type="submit"
              disabled={createMutation.isPending || employees.length === 0}
              className="h-8 rounded-lg px-4 text-xs font-medium"
            >
              {createMutation.isPending ? "Menyimpan..." : "Simpan Absensi"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
