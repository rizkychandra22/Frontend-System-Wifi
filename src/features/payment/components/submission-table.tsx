import { useEffect, useState } from "react";
import { AxiosError } from "axios";
import { AlertCircle, Check, Clock3, Eye, FileText, LoaderCircle, X } from "lucide-react";
import { toast } from "sonner";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Textarea } from "@/components/ui/textarea";
import { usePaymentSubmissions, useReviewPaymentSubmission } from "@/features/payment/hooks/use-payments";
import { paymentApi, type PaymentSubmission } from "@/lib/api/payment";
import { parseErrorMessage } from "@/lib/api-error";

interface PaymentSubmissionTableProps {
  searchQuery: string;
}

const currency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const formatPeriod = (value: string) => {
  const date = new Date(`${value.slice(0, 10)}T00:00:00`);
  if (Number.isNaN(date.getTime())) return value;
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(date);
};

function SubmissionStatus({ status }: { status: string }) {
  if (status === "pending") {
    return (
      <Badge className="border-amber-200 bg-amber-100 text-amber-800 hover:bg-amber-100">
        <Clock3 className="mr-1 h-3.5 w-3.5" /> Menunggu
      </Badge>
    );
  }
  if (status === "approved") {
    return (
      <Badge className="border-green-200 bg-green-100 text-green-700 hover:bg-green-100">
        <Check className="mr-1 h-3.5 w-3.5" /> Disetujui
      </Badge>
    );
  }
  return <Badge variant="destructive">Ditolak</Badge>;
}

export function PaymentSubmissionTable({ searchQuery }: PaymentSubmissionTableProps) {
  const { submissions, isLoading, isError, errorMessage, refetch } = usePaymentSubmissions();
  const reviewMutation = useReviewPaymentSubmission();
  const [selected, setSelected] = useState<PaymentSubmission | null>(null);
  const [proofUrl, setProofUrl] = useState<string | null>(null);
  const [proofType, setProofType] = useState("");
  const [isProofLoading, setIsProofLoading] = useState(false);
  const [isRejecting, setIsRejecting] = useState(false);
  const [rejectionReason, setRejectionReason] = useState("");

  useEffect(() => {
    return () => {
      if (proofUrl) URL.revokeObjectURL(proofUrl);
    };
  }, [proofUrl]);

  const filteredSubmissions = submissions.filter((submission) => {
    const query = searchQuery.trim().toLowerCase();
    if (!query) return true;
    return [
      submission.customer?.name ?? "",
      submission.customer?.phone ?? "",
      submission.wifi_package?.name ?? "",
      String(submission.id),
    ].some((value) => value.toLowerCase().includes(query));
  });

  const closeDetails = () => {
    setSelected(null);
    setProofUrl(null);
    setProofType("");
    setIsRejecting(false);
    setRejectionReason("");
  };

  const openDetails = async (submission: PaymentSubmission) => {
    setSelected(submission);
    setProofUrl(null);
    setProofType("");
    setIsProofLoading(true);
    try {
      const proof = await paymentApi.getPaymentSubmissionProof(submission.id);
      setProofUrl(URL.createObjectURL(proof));
      setProofType(proof.type);
    } catch (error) {
      const message =
        error instanceof AxiosError
          ? parseErrorMessage(error)
          : error instanceof Error
            ? error.message
            : "Bukti pembayaran gagal dimuat";
      toast.error(message || "Bukti pembayaran gagal dimuat");
    } finally {
      setIsProofLoading(false);
    }
  };

  const approveSubmission = () => {
    if (!selected) return;
    reviewMutation.mutate(
      { id: selected.id, status: "approved" },
      { onSuccess: closeDetails },
    );
  };

  const rejectSubmission = () => {
    if (!selected) return;
    const reason = rejectionReason.trim();
    if (!reason) {
      toast.error("Alasan penolakan wajib diisi");
      return;
    }
    reviewMutation.mutate(
      { id: selected.id, status: "rejected", rejection_reason: reason },
      { onSuccess: closeDetails },
    );
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center gap-2 rounded-xl border bg-card p-10 text-sm text-muted-foreground">
        <LoaderCircle className="h-4 w-4 animate-spin" /> Memuat pengajuan pembayaran...
      </div>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Pengajuan pembayaran gagal dimuat</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>{errorMessage || "Terjadi kesalahan saat mengambil data."}</span>
          <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
            Coba lagi
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <>
      <div className="overflow-hidden rounded-xl border bg-card shadow-sm">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[900px] text-left text-sm">
            <thead className="border-b bg-muted/50 text-muted-foreground">
              <tr>
                <th className="px-4 py-3 font-medium">Pelanggan</th>
                <th className="px-4 py-3 font-medium">Paket</th>
                <th className="px-4 py-3 font-medium">Periode</th>
                <th className="px-4 py-3 font-medium">Total</th>
                <th className="px-4 py-3 font-medium">Metode</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3 text-right font-medium">Aksi</th>
              </tr>
            </thead>
            <tbody>
              {filteredSubmissions.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-12 text-center text-muted-foreground">
                    <FileText className="mx-auto mb-2 h-8 w-8 opacity-25" />
                    {submissions.length === 0
                      ? "Belum ada pengajuan pembayaran."
                      : "Pengajuan tidak ditemukan."}
                  </td>
                </tr>
              ) : (
                filteredSubmissions.map((submission) => (
                  <tr key={submission.id} className="border-b last:border-0 hover:bg-muted/30">
                    <td className="px-4 py-3">
                      <div className="font-medium">{submission.customer?.name || "Pelanggan"}</div>
                      <div className="text-xs text-muted-foreground">
                        {submission.customer?.phone || "-"}
                      </div>
                    </td>
                    <td className="px-4 py-3">{submission.wifi_package?.name || "-"}</td>
                    <td className="px-4 py-3">{formatPeriod(submission.billing_period)}</td>
                    <td className="px-4 py-3 font-medium">{currency(submission.total_amount)}</td>
                    <td className="px-4 py-3">{submission.payment_method}</td>
                    <td className="px-4 py-3">
                      <SubmissionStatus status={submission.status} />
                    </td>
                    <td className="px-4 py-3 text-right">
                      <Button size="sm" variant="outline" onClick={() => void openDetails(submission)}>
                        <Eye className="h-3.5 w-3.5" /> Periksa
                      </Button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <Dialog open={selected !== null} onOpenChange={(open) => !open && closeDetails()}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>Periksa Pengajuan Pembayaran</DialogTitle>
            <DialogDescription>
              {selected?.customer?.name || "Pelanggan"} · {selected?.customer?.phone || "-"}
            </DialogDescription>
          </DialogHeader>

          {selected && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-3 rounded-lg border bg-muted/30 p-4 text-sm sm:grid-cols-4">
                <div>
                  <p className="text-xs text-muted-foreground">Periode</p>
                  <p className="font-medium">{formatPeriod(selected.billing_period)}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Paket</p>
                  <p className="font-medium">{selected.wifi_package?.name || "-"}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Metode</p>
                  <p className="font-medium">{selected.payment_method}</p>
                </div>
                <div>
                  <p className="text-xs text-muted-foreground">Total</p>
                  <p className="font-semibold">{currency(selected.total_amount)}</p>
                </div>
              </div>

              <div className="flex min-h-56 items-center justify-center overflow-hidden rounded-lg border bg-muted/20">
                {isProofLoading ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <LoaderCircle className="h-4 w-4 animate-spin" /> Memuat bukti...
                  </div>
                ) : proofUrl && proofType.startsWith("image/") ? (
                  <img src={proofUrl} alt="Bukti pembayaran pelanggan" className="max-h-[55vh] object-contain" />
                ) : proofUrl && proofType === "application/pdf" ? (
                  <iframe src={proofUrl} title="Bukti pembayaran pelanggan" className="h-[55vh] w-full" />
                ) : (
                  <p className="px-4 text-center text-sm text-muted-foreground">
                    Bukti pembayaran tidak dapat ditampilkan.
                  </p>
                )}
              </div>

              {selected.status === "rejected" && selected.rejection_reason && (
                <Alert variant="destructive">
                  <X className="h-4 w-4" />
                  <AlertTitle>Alasan penolakan sebelumnya</AlertTitle>
                  <AlertDescription>{selected.rejection_reason}</AlertDescription>
                </Alert>
              )}

              {selected.status === "pending" && (
                <div className="space-y-3 border-t pt-4">
                  {isRejecting && (
                    <div className="space-y-2">
                      <label htmlFor="rejection-reason" className="text-sm font-medium">
                        Alasan penolakan
                      </label>
                      <Textarea
                        id="rejection-reason"
                        value={rejectionReason}
                        onChange={(event) => setRejectionReason(event.target.value)}
                        maxLength={1000}
                        placeholder="Jelaskan alasan pengajuan ditolak..."
                        disabled={reviewMutation.isPending}
                      />
                    </div>
                  )}
                  <div className="flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
                    {isRejecting ? (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={reviewMutation.isPending}
                          onClick={() => {
                            setIsRejecting(false);
                            setRejectionReason("");
                          }}
                        >
                          Batal
                        </Button>
                        <Button
                          type="button"
                          variant="destructive"
                          disabled={reviewMutation.isPending || !rejectionReason.trim()}
                          onClick={rejectSubmission}
                        >
                          {reviewMutation.isPending ? "Memproses..." : "Tolak Pengajuan"}
                        </Button>
                      </>
                    ) : (
                      <>
                        <Button
                          type="button"
                          variant="outline"
                          disabled={reviewMutation.isPending}
                          onClick={() => setIsRejecting(true)}
                        >
                          <X className="h-4 w-4" /> Tolak
                        </Button>
                        <Button
                          type="button"
                          disabled={reviewMutation.isPending}
                          onClick={approveSubmission}
                        >
                          {reviewMutation.isPending ? (
                            <LoaderCircle className="h-4 w-4 animate-spin" />
                          ) : (
                            <Check className="h-4 w-4" />
                          )}
                          Setujui Pembayaran
                        </Button>
                      </>
                    )}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
