import { Wifi, CalendarDays, CheckCircle2 } from "lucide-react";
import { type Subscription } from "@/lib/api/subscription";
import { useAdminContact } from "@/hooks/use-users";
import { Button } from "@/components/ui/button";

interface SubscriptionActiveProps {
  subscription: Subscription | null;
}

export function SubscriptionActive({ subscription }: SubscriptionActiveProps) {
  const { data: adminContact } = useAdminContact();

  let waNumber = "6285155010482"; // Fallback
  if (adminContact?.phone) {
    waNumber = adminContact.phone;
    if (waNumber.startsWith("0")) {
      waNumber = "62" + waNumber.substring(1);
    }
  }

  const waLink = `https://wa.me/${waNumber}?text=${encodeURIComponent("Halo Admin, saya tertarik untuk berlangganan/mengubah paket WiFi.")}`;

  return (
    <>
      {subscription ? (
        <div className="space-y-4">
          <h2 className="text-lg font-semibold border-b pb-2">Paket Aktif Saat Ini</h2>
          <div className="bg-card rounded-xl border p-6 shadow-sm relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Wifi className="w-48 h-48" />
            </div>

            <div className="relative z-10 space-y-6">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-primary/10 rounded-xl flex items-center justify-center text-primary">
                  <Wifi className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="text-xl font-bold">{subscription.wifi_package?.name}</h3>
                  <span className="inline-flex items-center gap-1 mt-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-700">
                    <CheckCircle2 className="w-3 h-3" /> Aktif
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">Harga Paket</p>
                  <p className="text-xl font-semibold">
                    Rp {subscription.wifi_package?.price.toLocaleString("id-ID")}{" "}
                    <span className="text-sm font-normal text-muted-foreground">/ bulan</span>
                  </p>
                </div>

                <div className="space-y-1">
                  <p className="text-sm text-muted-foreground">
                    Jadwal Penagihan Setiap tanggal {subscription.billing_day}
                  </p>
                  <div className="flex items-center gap-2">
                    <CalendarDays className="w-4 h-4 text-muted-foreground" />
                    <p className="font-medium text-xs sm:text-sm">
                      Pembayaran berikutnya:{" "}
                      {new Date(subscription.next_due_date).toLocaleDateString("id-ID", {
                        day: "numeric",
                        month: "long",
                        year: "numeric",
                      })}
                    </p>
                  </div>
                </div>
              </div>

              <div className="pt-4 mt-4 border-t border-border">
                <p className="text-sm text-muted-foreground">
                  Jika Anda ingin mengubah paket langganan, silakan{" "}
                  <a
                    href={waLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-primary hover:underline font-medium"
                  >
                    hubungi admin melalui WhatsApp
                  </a>
                  .
                </p>
              </div>
            </div>
          </div>
        </div>
      ) : (
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-xl p-6 text-center shadow-sm">
          <Wifi className="w-12 h-12 text-blue-500 mx-auto mb-3" />
          <h3 className="font-bold text-lg text-blue-900 dark:text-blue-100">
            Anda Belum Berlangganan
          </h3>
          <p className="text-blue-700 dark:text-blue-300 mt-1 mb-4">
            Hubungi admin kami untuk memilih paket dan mulai berlangganan.
          </p>
          <Button asChild size="sm">
            <a href={waLink} target="_blank" rel="noopener noreferrer">
              Hubungi Admin (WhatsApp)
            </a>
          </Button>
        </div>
      )}

    </>
  );
}
