import { useState, type FormEvent, type ChangeEvent } from "react";
import {
  AlertCircle,
  CheckCircle2,
  Clock3,
  FileText,
  LoaderCircle,
  ReceiptText,
  Upload,
  X,
} from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CustomerPaymentMethods } from "@/features/dashboard/components/payment-methods";
import { useCreatePaymentSubmission, useCurrentBill } from "@/features/payment/hooks/use-payments";
import { getUser } from "@/lib/auth-utils";
import { toast } from "sonner";

const MAX_PROOF_SIZE = 5 * 1024 * 1024;
const ACCEPTED_PROOF_TYPES = ["image/jpeg", "image/png", "image/webp", "application/pdf"];

const currency = (value: number) =>
  new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(value);

const formatBillingPeriod = (value: string) => {
  const datePart = value.slice(0, 10);
  const date = new Date(`${datePart}T00:00:00`);
  if (Number.isNaN(date.getTime())) return datePart;
  return new Intl.DateTimeFormat("id-ID", { month: "long", year: "numeric" }).format(date);
};

const formatDateOnly = (value: string) => {
  const date = new Date(`${value.slice(0, 10)}T00:00:00Z`);
  if (Number.isNaN(date.getTime())) return value.slice(0, 10);
  return date.toLocaleDateString("id-ID", {
    timeZone: "UTC",
    day: "numeric",
    month: "long",
    year: "numeric",
  });
};

function SubmissionStatus({ status }: { status: string }) {
  switch (status.toLowerCase()) {
    case "paid":
    case "approved":
      return (
        <Badge className="border-green-200 bg-green-100 text-green-700 hover:bg-green-100">
          <CheckCircle2 className="mr-1 h-3.5 w-3.5" /> Lunas
        </Badge>
      );
    case "pending":
      return (
        <Badge className="border-amber-200 bg-amber-100 text-amber-800 hover:bg-amber-100">
          <Clock3 className="mr-1 h-3.5 w-3.5" /> Menunggu verifikasi
        </Badge>
      );
    case "rejected":
      return <Badge variant="destructive">Ditolak</Badge>;
    default:
      return <Badge variant="outline">Belum dibayar</Badge>;
  }
}

export function CustomerPaymentSubmission() {
  const user = getUser();
  const customerId = user?.id;
  const { currentBill, isLoading, isError, errorMessage, refetch } = useCurrentBill(customerId);
  const submissionMutation = useCreatePaymentSubmission(customerId);
  const [paymentMethod, setPaymentMethod] = useState("");
  const [proof, setProof] = useState<File | null>(null);

  const handleProofChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0] ?? null;
    event.target.value = "";
    if (!file) return;

    if (!ACCEPTED_PROOF_TYPES.includes(file.type)) {
      toast.error("Bukti harus berupa file JPEG, PNG, WebP, atau PDF");
      return;
    }
    if (file.size > MAX_PROOF_SIZE) {
      toast.error("Ukuran bukti pembayaran maksimal 5 MB");
      return;
    }
    setProof(file);
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!paymentMethod || !proof) {
      toast.error("Pilih metode pembayaran dan unggah bukti transfer terlebih dahulu");
      return;
    }

    try {
      await submissionMutation.mutateAsync({ payment_method: paymentMethod, proof });
      setPaymentMethod("");
      setProof(null);
    } catch {
      // The mutation displays the server error through a toast.
    }
  };

  if (!customerId) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Sesi login tidak ditemukan</AlertTitle>
        <AlertDescription>Silakan login kembali untuk melihat tagihan Anda.</AlertDescription>
      </Alert>
    );
  }

  if (isLoading) {
    return (
      <Card>
        <CardContent className="flex items-center gap-3 p-6 text-sm text-muted-foreground">
          <LoaderCircle className="h-4 w-4 animate-spin" /> Memuat tagihan berjalan...
        </CardContent>
      </Card>
    );
  }

  if (isError) {
    return (
      <Alert variant="destructive">
        <AlertCircle className="h-4 w-4" />
        <AlertTitle>Tagihan gagal dimuat</AlertTitle>
        <AlertDescription className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
          <span>{errorMessage || "Terjadi kesalahan saat mengambil tagihan."}</span>
          <Button type="button" size="sm" variant="outline" onClick={() => void refetch()}>
            Coba lagi
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  if (!currentBill) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-lg">
            <ReceiptText className="h-5 w-5 text-primary" /> Tagihan Berjalan
          </CardTitle>
          <CardDescription>
            Belum ada tagihan yang dapat dibayar. Tagihan akan muncul setelah langganan aktif.
          </CardDescription>
        </CardHeader>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
          <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2 text-lg">
              <ReceiptText className="h-5 w-5 text-primary" /> Tagihan Berjalan
            </CardTitle>
            <CardDescription>
              Tagihan periode {formatBillingPeriod(currentBill.billing_period)} untuk paket{" "}
              {currentBill.wifi_package.name}.
            </CardDescription>
          </div>
          <SubmissionStatus status={currentBill.status} />
        </div>
      </CardHeader>

      <CardContent className="space-y-6">
        <div className="flex justify-between gap-4 rounded-lg border bg-muted/30 p-4 text-sm font-semibold">
          <span>Tagihan paket WiFi</span>
          <span className="text-right text-primary">{currency(currentBill.wifi_package.price)}</span>
        </div>

        {currentBill.status === "pending" && (
          <Alert>
            <Clock3 className="h-4 w-4" />
            <AlertTitle>Bukti pembayaran sedang diperiksa</AlertTitle>
            <AlertDescription>
              Pengajuan Anda sudah diterima. Tunggu verifikasi admin atau karyawan sebelum mengirim
              bukti lain.
            </AlertDescription>
          </Alert>
        )}

        {currentBill.status === "rejected" && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertTitle>Pengajuan pembayaran ditolak</AlertTitle>
            <AlertDescription>
              {currentBill.rejection_reason ||
                "Periksa kembali bukti pembayaran Anda, lalu kirim pengajuan baru."}
            </AlertDescription>
          </Alert>
        )}

        {currentBill.status === "paid" && (
          <Alert>
            <CheckCircle2 className="h-4 w-4" />
            <AlertTitle>Pembayaran periode ini sudah lunas</AlertTitle>
            <AlertDescription>Terima kasih, pembayaran Anda telah berhasil diverifikasi.</AlertDescription>
          </Alert>
        )}

        {currentBill.status === "window_closed" && (
          <Alert>
            <Clock3 className="h-4 w-4" />
            <AlertTitle>Belum masuk waktu pembayaran</AlertTitle>
            <AlertDescription>
              Pembayaran dapat diajukan mulai {formatDateOnly(currentBill.payment_window_start)}
              sampai {formatDateOnly(currentBill.payment_window_end)}.
            </AlertDescription>
          </Alert>
        )}

        {currentBill.can_submit && (
          <>
            <div className="space-y-3">
              <div>
                <h3 className="font-semibold">Cara pembayaran</h3>
                <p className="text-sm text-muted-foreground">
                  Bayar sebesar total tagihan di atas, lalu unggah bukti transaksi yang berhasil.
                </p>
              </div>
              <CustomerPaymentMethods />
            </div>

            <form className="space-y-4 border-t pt-5" onSubmit={handleSubmit}>
              <div className="space-y-2">
                <Label htmlFor="payment-method">Metode pembayaran</Label>
                <Select value={paymentMethod} onValueChange={setPaymentMethod}>
                  <SelectTrigger id="payment-method">
                    <SelectValue placeholder="Pilih metode pembayaran" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="BCA">Transfer BCA</SelectItem>
                    <SelectItem value="Dana">DANA</SelectItem>
                    <SelectItem value="Qris">QRIS</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="payment-proof">Bukti pembayaran</Label>
                <Input
                  id="payment-proof"
                  type="file"
                  accept="image/jpeg,image/png,image/webp,application/pdf"
                  onChange={handleProofChange}
                  disabled={submissionMutation.isPending}
                />
                <p className="text-xs text-muted-foreground">
                  JPEG, PNG, WebP, atau PDF. Ukuran maksimal 5 MB.
                </p>
                {proof && (
                  <div className="flex items-center justify-between gap-3 rounded-md border bg-muted/30 px-3 py-2 text-sm">
                    <span className="flex min-w-0 items-center gap-2">
                      <FileText className="h-4 w-4 shrink-0 text-primary" />
                      <span className="truncate">{proof.name}</span>
                      <span className="shrink-0 text-xs text-muted-foreground">
                        {(proof.size / (1024 * 1024)).toFixed(2)} MB
                      </span>
                    </span>
                    <Button
                      type="button"
                      size="icon"
                      variant="ghost"
                      aria-label="Hapus file bukti"
                      disabled={submissionMutation.isPending}
                      onClick={() => setProof(null)}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>

              <div className="flex justify-end">
                <Button
                  type="submit"
                  disabled={!paymentMethod || !proof || submissionMutation.isPending}
                >
                  {submissionMutation.isPending ? (
                    <>
                      <LoaderCircle className="h-4 w-4 animate-spin" /> Mengirim...
                    </>
                  ) : (
                    <>
                      <Upload className="h-4 w-4" /> Ajukan Pembayaran
                    </>
                  )}
                </Button>
              </div>
            </form>
          </>
        )}
      </CardContent>
    </Card>
  );
}
