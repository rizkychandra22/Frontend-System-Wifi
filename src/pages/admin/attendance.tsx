import { AttendanceHistoryTable } from "@/features/attendance/table-history";
import { useAllAttendance } from "@/hooks/use-attendance";

export default function AdminAttendancePage() {
  const { attendances, errorMessage } = useAllAttendance();

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Data Absensi</h2>
        <p className="text-sm text-muted-foreground">Kelola riwayat absensi karyawan.</p>
      </div>

      {errorMessage && (
        <div className="rounded-lg bg-destructive/10 p-4 text-destructive">{errorMessage}</div>
      )}

      <AttendanceHistoryTable attendances={attendances} />
    </div>
  );
}
