import { AttendanceRecord } from "@/features/attendance/record";
import { AttendanceTable } from "@/features/attendance/table";
import { useAllAttendance } from "@/hooks/use-attendance";
import { getUserData } from "@/lib/auth-utils";

export default function AttendancePage() {
  const role = getUserData()?.role?.toLowerCase();
  const isAdmin = role === "admin";
  const { attendances, errorMessage } = useAllAttendance({ enabled: isAdmin });

  if (isAdmin) {
    return (
      <div className="space-y-6">
        <div>
          <h2 className="text-2xl font-bold tracking-tight">Data Absensi</h2>
          <p className="text-sm text-muted-foreground">Kelola riwayat absensi karyawan.</p>
        </div>

        {errorMessage && (
          <div className="rounded-lg bg-destructive/10 p-4 text-destructive">{errorMessage}</div>
        )}

        <AttendanceTable attendances={attendances} />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Data Absensi</h2>
        <p className="text-sm text-muted-foreground">Catat kehadiran dan lihat riwayat absensi Anda.</p>
      </div>

      <AttendanceRecord />

      <section className="space-y-4">
        <h3 className="text-lg font-semibold tracking-tight">Riwayat Kehadiran</h3>
        <AttendanceTable />
      </section>
    </div>
  );
}
