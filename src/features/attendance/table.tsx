import { type AttendanceRecord } from "@/lib/api/attendance";
import { useMemo, useState } from "react";
import { ArrowUpDown, Edit, Plus } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  DataTable,
  type DataTableColumn,
  type DataTableColumnDef,
} from "@/components/common/data-table";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { useAttendanceHistory, useUpdateAttendance } from "@/hooks/use-attendance";
import { AttendanceInput } from "@/features/attendance/input";
import { getUserData } from "@/lib/auth-utils";

interface AttendanceTableProps {
  attendances?: AttendanceRecord[];
}

export function AttendanceTable({ attendances }: AttendanceTableProps) {
  const role = getUserData()?.role?.toLowerCase();
  const isAdmin = role === "admin";
  const isEmployee = role === "employee";
  const { history } = useAttendanceHistory({ enabled: isEmployee });
  const records = isAdmin ? (attendances ?? []) : history;
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [statusFilter, setStatusFilter] = useState("Semua Status");
  const [gradeFilter, setGradeFilter] = useState("Semua Grade");

  // Edit Modal State
  const [editingRecord, setEditingRecord] = useState<AttendanceRecord | null>(null);
  const [clockInTime, setClockInTime] = useState("");
  const [clockOutTime, setClockOutTime] = useState("");
  const [notes, setNotes] = useState("");
  const [isManualDialogOpen, setIsManualDialogOpen] = useState(false);

  const updateMutation = useUpdateAttendance();

  const formatTimeToInputValue = (isoStr: string | null) => {
    if (!isoStr) return "";
    try {
      const d = new Date(isoStr);
      if (isNaN(d.getTime())) return "";
      const hours = String(d.getHours()).padStart(2, "0");
      const minutes = String(d.getMinutes()).padStart(2, "0");
      return `${hours}:${minutes}`;
    } catch {
      return "";
    }
  };

  const handleOpenEdit = (record: AttendanceRecord) => {
    setEditingRecord(record);
    setClockInTime(formatTimeToInputValue(record.clock_in));
    setClockOutTime(formatTimeToInputValue(record.clock_out));
    setNotes(record.notes || "");
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingRecord) return;

    await updateMutation.mutateAsync({
      id: editingRecord.id,
      data: {
        clock_in: clockInTime.trim() || null,
        clock_out: clockOutTime.trim() || null,
        notes: notes.trim() || null,
      },
    });

    setEditingRecord(null);
  };

  const filteredAttendances = records.filter((record) => {
    if (startDate && record.date < startDate) return false;
    if (endDate && record.date > endDate) return false;
    if (statusFilter !== "Semua Status" && record.status !== statusFilter) return false;
    if (gradeFilter !== "Semua Grade" && record.grade !== gradeFilter) return false;
    return true;
  });

  const columns = useMemo<DataTableColumnDef<AttendanceRecord>[]>(
    () => [
      ...(isAdmin
        ? [
            {
              id: "employee",
              accessorFn: (record: AttendanceRecord) => record.user?.name || "Unknown",
              header: ({ column }: { column: DataTableColumn<AttendanceRecord> }) => (
                <Button
                  variant="ghost"
                  className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
                  onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
                >
                  Karyawan <ArrowUpDown className="ml-2 h-4 w-4" />
                </Button>
              ),
              cell: ({ row }: { row: { original: AttendanceRecord } }) => (
                <div className="whitespace-nowrap">
                  <div className="text-sm font-medium text-foreground">
                    {row.original.user?.name || "Unknown"}
                  </div>
                  <div className="text-xs text-muted-foreground">{row.original.user?.phone || "-"}</div>
                </div>
              ),
            },
          ]
        : []),
      {
        accessorKey: "date",
        header: ({ column }: { column: DataTableColumn<AttendanceRecord> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Tanggal <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: AttendanceRecord } }) => (
          <span className="whitespace-nowrap text-sm text-foreground">
            {new Date(row.original.date).toLocaleDateString("id-ID", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </span>
        ),
      },
      {
        id: "clock_in",
        accessorFn: (record: AttendanceRecord) => record.clock_in || "",
        header: ({ column }: { column: DataTableColumn<AttendanceRecord> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Absen Masuk <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: AttendanceRecord } }) => {
          const record = row.original;
          const time = record.clock_in
            ? new Date(record.clock_in).toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
              })
            : null;
          const value =
            record.status === "Izin"
              ? !time
                ? "Fullday Permission"
                : `Hadir (${time})`
              : time
                ? `Hadir (${time})`
                : record.status === "Libur"
                  ? "Tidak Ada Absen"
                  : "-";
          return <span className="whitespace-nowrap text-sm font-medium text-foreground">{value}</span>;
        },
      },
      {
        id: "clock_out",
        accessorFn: (record: AttendanceRecord) => record.clock_out || "",
        header: ({ column }: { column: DataTableColumn<AttendanceRecord> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Absen Keluar <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: AttendanceRecord } }) => {
          const record = row.original;
          const time = record.clock_out
            ? new Date(record.clock_out).toLocaleTimeString("id-ID", {
                hour: "2-digit",
                minute: "2-digit",
              })
            : null;
          const value =
            record.status === "Izin"
              ? !record.clock_in
                ? "Fullday Permission"
                : "Halfday Permission"
              : time
                ? `Pulang (${time})`
                : record.status === "Libur"
                  ? "Tidak Ada Absen"
                  : "-";
          return <span className="whitespace-nowrap text-sm font-medium text-foreground">{value}</span>;
        },
      },
      {
        accessorKey: "grade",
        header: ({ column }: { column: DataTableColumn<AttendanceRecord> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Grade <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: AttendanceRecord } }) => (
          <span
            className={`whitespace-nowrap text-sm font-medium ${getGradeColor(row.original.grade)}`}
          >
            {row.original.grade || "-"}
          </span>
        ),
      },
      {
        accessorKey: "notes",
        header: ({ column }: { column: DataTableColumn<AttendanceRecord> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Keterangan <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: AttendanceRecord } }) => (
          <span className="text-sm text-foreground">{row.original.notes || "-"}</span>
        ),
      },
      {
        accessorKey: "status",
        header: ({ column }: { column: DataTableColumn<AttendanceRecord> }) => (
          <Button
            variant="ghost"
            className="-ml-4 text-sm font-semibold text-muted-foreground hover:bg-transparent hover:text-primary"
            onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
          >
            Status <ArrowUpDown className="ml-2 h-4 w-4" />
          </Button>
        ),
        cell: ({ row }: { row: { original: AttendanceRecord } }) => (
          <span
            className={`inline-flex whitespace-nowrap rounded-full border px-2.5 py-1 text-xs font-semibold ${getStatusBadgeColor(row.original.status)}`}
          >
            {row.original.status}
          </span>
        ),
      },
      ...(isAdmin
        ? [
            {
              id: "actions",
              header: () => <div className="text-right text-sm font-semibold">Aksi</div>,
              cell: ({ row }: { row: { original: AttendanceRecord } }) => (
                <div className="flex justify-end">
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8 text-blue-500 hover:bg-blue-50 hover:text-blue-600 dark:hover:bg-blue-950"
                    onClick={() => handleOpenEdit(row.original)}
                    title="Edit"
                    aria-label={`Edit absensi ${row.original.user?.name || "karyawan"}`}
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                </div>
              ),
              enableSorting: false,
            },
          ]
        : []),
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );

  const getStatusBadgeColor = (rawStatus: string) => {
    const status = (rawStatus || "").trim().toLowerCase();
    switch (status) {
      case "proses":
        return "bg-blue-100 text-blue-700 border-blue-200";
      case "hadir":
        return "bg-green-100 text-green-700 border-green-200";
      case "libur":
        return "bg-red-100 text-red-700 border-red-200";
      case "izin":
        return "bg-amber-100 text-amber-700 border-amber-200";
      default:
        return "bg-gray-100 text-gray-700 border-gray-200";
    }
  };

  const getGradeColor = (grade: string) => {
    switch (grade) {
      case "Disiplin":
      case "Tepat Waktu":
        return "text-green-600";
      case "Toleransi Terlambat":
        return "text-amber-600";
      case "Terlambat":
        return "text-red-600";
      default:
        return "text-gray-600";
    }
  };

  return (
    <div className="space-y-4">
      <DataTable
        columns={columns}
        data={filteredAttendances}
        showSearch={false}
        mobileLayout="row"
        paginationLabels={{ noResults: "Belum ada riwayat absen." }}
        toolbarExtra={
          <div className="flex w-full flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
            <div className="grid w-full grid-cols-2 gap-2 sm:flex sm:w-auto sm:gap-3">
              <div className="w-full sm:w-40">
                <Select value={statusFilter} onValueChange={setStatusFilter}>
                  <SelectTrigger className="h-9 w-full text-xs">
                    <SelectValue placeholder="Semua Status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Semua Status">Semua Status</SelectItem>
                    <SelectItem value="Hadir">Hadir</SelectItem>
                    <SelectItem value="Proses">Proses</SelectItem>
                    <SelectItem value="Izin">Izin</SelectItem>
                    <SelectItem value="Libur">Libur</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="w-full sm:w-40">
                <Select value={gradeFilter} onValueChange={setGradeFilter}>
                  <SelectTrigger className="h-9 w-full text-xs">
                    <SelectValue placeholder="Semua Grade" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="Semua Grade">Semua Grade</SelectItem>
                    <SelectItem value="Disiplin">Disiplin</SelectItem>
                    <SelectItem value="Tepat Waktu">Tepat Waktu</SelectItem>
                    <SelectItem value="Toleransi Terlambat">Toleransi Terlambat</SelectItem>
                    <SelectItem value="Terlambat">Terlambat</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>

            <div className="flex w-full flex-col gap-2 sm:w-auto sm:flex-row">
              <div className="flex w-full items-center gap-2 sm:w-auto">
                <Input
                  type="date"
                  value={startDate}
                  onChange={(event) => setStartDate(event.target.value)}
                  aria-label="Tanggal mulai"
                  className="h-9 min-w-0 flex-1 text-xs sm:w-36"
                />
                <Input
                  type="date"
                  value={endDate}
                  onChange={(event) => setEndDate(event.target.value)}
                  aria-label="Tanggal akhir"
                  className="h-9 min-w-0 flex-1 text-xs sm:w-36"
                />
              </div>
              {isAdmin && (
                <Button
                  type="button"
                  size="sm"
                  onClick={() => setIsManualDialogOpen(true)}
                  className="h-9 w-full shrink-0 rounded-lg text-xs font-medium shadow-sm sm:w-auto"
                >
                  <Plus className="mr-1.5 h-4 w-4" />
                  Input Absen
                </Button>
              )}
            </div>
          </div>
        }
      />
      {isAdmin && (
        <>
          {/* Dialog Edit Jam Kehadiran */}
          <Dialog open={!!editingRecord} onOpenChange={(open) => !open && setEditingRecord(null)}>
        <DialogContent className="max-w-lg w-[95%] sm:w-full max-h-[90vh] overflow-y-auto no-scrollbar">
          <DialogHeader>
            <DialogTitle>Ubah Jam Kehadiran Karyawan</DialogTitle>
            <DialogDescription>
              Sesuaikan jam absen masuk dan pulang karyawan jika terjadi server down atau kendala
              teknis.
            </DialogDescription>
          </DialogHeader>

          {editingRecord && (
            <form onSubmit={handleSaveEdit} className="space-y-4 py-2">
              {/* Employee & Date Info Card */}
              <div className="bg-muted/40 border border-border/60 rounded-xl p-3.5 space-y-1.5 text-xs">
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Karyawan:</span>
                  <span className="font-bold text-foreground">
                    {editingRecord.user?.name || "Unknown"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">No. Telepon:</span>
                  <span className="font-medium text-foreground">
                    {editingRecord.user?.phone || "-"}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-muted-foreground">Tanggal Absensi:</span>
                  <span className="font-bold text-foreground">
                    {new Date(editingRecord.date).toLocaleDateString("id-ID", {
                      weekday: "long",
                      year: "numeric",
                      month: "long",
                      day: "numeric",
                    })}
                  </span>
                </div>
              </div>

              {/* Jam Masuk & Jam Keluar */}
              <div className="grid grid-cols-2 gap-3">
                <div className="space-y-1.5">
                  <Label htmlFor="clockIn" className="text-xs font-semibold">
                    Jam Absen Masuk
                  </Label>
                  <Input
                    id="clockIn"
                    type="time"
                    value={clockInTime}
                    onChange={(e) => setClockInTime(e.target.value)}
                    className="h-9 text-xs"
                  />
                  <p className="text-[11px] text-muted-foreground">Format: HH:mm (contoh: 08:00)</p>
                </div>

                <div className="space-y-1.5">
                  <Label htmlFor="clockOut" className="text-xs font-semibold">
                    Jam Absen Keluar
                  </Label>
                  <Input
                    id="clockOut"
                    type="time"
                    value={clockOutTime}
                    onChange={(e) => setClockOutTime(e.target.value)}
                    className="h-9 text-xs"
                  />
                  <p className="text-[11px] text-muted-foreground">Format: HH:mm (contoh: 17:00)</p>
                </div>
              </div>

              {/* Notes */}
              <div className="space-y-1.5">
                <Label htmlFor="editNotes" className="text-xs font-semibold">
                  Keterangan / Catatan Penyesuaian
                </Label>
                <Textarea
                  id="editNotes"
                  placeholder="Contoh: Server down, jam masuk disesuaikan admin ke 08:00"
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  className="text-xs min-h-[70px] resize-none"
                />
              </div>

              {/* Form Buttons */}
              <div className="flex justify-end gap-2 pt-2">
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  onClick={() => setEditingRecord(null)}
                  disabled={updateMutation.isPending}
                  className="h-8 text-xs px-3"
                >
                  Batal
                </Button>
                <Button
                  type="submit"
                  size="sm"
                  disabled={updateMutation.isPending}
                  className="h-8 text-xs px-4"
                >
                  {updateMutation.isPending ? "Menyimpan..." : "Simpan Perubahan"}
                </Button>
              </div>
            </form>
          )}
        </DialogContent>
          </Dialog>

          <AttendanceInput open={isManualDialogOpen} onOpenChange={setIsManualDialogOpen} />
        </>
      )}
    </div>
  );
}
