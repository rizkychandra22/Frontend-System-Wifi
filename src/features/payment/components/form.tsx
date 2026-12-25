import { Button } from "@/components/ui/button";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandList,
} from "@/components/ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { cn } from "@/lib/utils";
import type { User } from "@/lib/api/users";
import type { WifiPackage } from "@/lib/api/wifi_package";
import { Check, ChevronsUpDown } from "lucide-react";
import { type FormEvent, useEffect, useState } from "react";
import { useCustomerSubscription } from "@/features/subscriptions/hooks/use-subscriptions";

export interface PaymentFormData {
  customer_id: string;
  wifi_package_id: string;
  payment_method: string;
}

interface PaymentFormProps {
  initialData: PaymentFormData;
  onChange: (data: PaymentFormData) => void;
  onSubmit: (e: FormEvent) => void;
  isSubmitting: boolean;
  popoverContainer?: HTMLElement | null;
  submitLabel?: string;
  customers: User[];
  packages: WifiPackage[];
  isEdit?: boolean;
}

export function PaymentForm({
  initialData,
  onChange,
  onSubmit,
  isSubmitting,
  popoverContainer,
  submitLabel = "Simpan Pembayaran",
  customers,
  packages,
  isEdit = false,
}: PaymentFormProps) {
  const [isCustomerDropdownOpen, setIsCustomerDropdownOpen] = useState(false);
  const customerId = initialData.customer_id ? Number(initialData.customer_id) : null;
  const selectedCustomer = customers.find((customer) => customer.id === customerId);

  // Fetch subscription dan payments secara dinamis saat customer_id dipilih
  const { subscription, isLoading: isSubLoading } = useCustomerSubscription(
    customerId ?? undefined,
  );

  // Auto-fill paket WiFi berdasarkan langganan aktif pelanggan
  useEffect(() => {
    if (subscription && subscription.wifi_package_id && !isEdit) {
      onChange({
        ...initialData,
        wifi_package_id: subscription.wifi_package_id.toString(),
      });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subscription, isEdit]);

  const selectedService = packages.find((s) => s.id.toString() === initialData.wifi_package_id);
  const totalAmount = selectedService ? selectedService.price : 0;
  const ppn = totalAmount * 0.11;
  const packagePrice = totalAmount - ppn;

  // Logika Sistem Lock 14 Hari & Status Langganan
  let lockMessage = "";
  let isLocked = false;

  if (customerId && !isEdit) {
    if (isSubLoading) {
      lockMessage = "Memeriksa status pelanggan...";
      isLocked = true;
    } else if (!subscription) {
      lockMessage =
        "Pelanggan ini belum terdaftar di langganan aktif. Silakan tambahkan data langganan pelanggan terlebih dahulu.";
      isLocked = true;
    } else if (subscription.status !== "active") {
      lockMessage = `Langganan pelanggan saat ini ditangguhkan/berhenti (Status: ${subscription.status}). Aktifkan kembali langganan di tab Data Langganan.`;
      isLocked = true;
    } else {
      const dateParts = (value: Date) => {
        const parts = new Intl.DateTimeFormat("en-CA", {
          timeZone: "Asia/Jakarta",
          year: "numeric",
          month: "2-digit",
          day: "2-digit",
        }).formatToParts(value);
        const part = (type: string) => Number(parts.find((item) => item.type === type)?.value);
        return Date.UTC(part("year"), part("month") - 1, part("day"));
      };
      const dueTimestamp = dateParts(new Date(subscription.next_due_date));
      const todayTimestamp = dateParts(new Date());
      const day = 24 * 60 * 60 * 1000;
      const firstPaymentDay = dueTimestamp - 7 * day;
      const lastPaymentDay = dueTimestamp + 3 * day;
      const formatDay = (timestamp: number) =>
        new Date(timestamp).toLocaleDateString("id-ID", {
          timeZone: "UTC",
          day: "numeric",
          month: "long",
          year: "numeric",
        });

      if (todayTimestamp < firstPaymentDay || todayTimestamp > lastPaymentDay) {
        isLocked = true;
        lockMessage = `Pembayaran dapat diinput mulai ${formatDay(firstPaymentDay)} sampai ${formatDay(lastPaymentDay)} (H-7 sampai H+3 dari jatuh tempo).`;
      }
    }
  }

  return (
    <form onSubmit={onSubmit} className="max-h-[75vh] space-y-6 overflow-y-auto no-scrollbar">
      <div className="space-y-2">
        <label className="text-sm font-medium">Nama Pelanggan</label>
        {isEdit ? (
          <Input
            value={
              customers.find((c) => c.id.toString() === initialData.customer_id)?.name || "Unknown"
            }
            readOnly
            className="bg-muted text-foreground cursor-default"
          />
        ) : (
          <Popover open={isCustomerDropdownOpen} onOpenChange={setIsCustomerDropdownOpen}>
            <PopoverTrigger asChild>
              <Button
                type="button"
                variant="outline"
                role="combobox"
                aria-expanded={isCustomerDropdownOpen}
                disabled={isSubmitting}
                className="h-9 w-full justify-between px-3 text-sm font-normal"
              >
                <span className="truncate">
                  {selectedCustomer
                    ? `${selectedCustomer.name} - ${selectedCustomer.phone}`
                    : "Cari dan pilih pelanggan..."}
                </span>
                <ChevronsUpDown className="ml-2 h-4 w-4 shrink-0 opacity-50" />
              </Button>
            </PopoverTrigger>
            <PopoverContent
              container={popoverContainer}
              className="pointer-events-auto w-[var(--radix-popover-trigger-width)] p-0"
              align="start"
            >
              <Command>
                <CommandInput autoFocus placeholder="Ketik nama atau nomor telepon..." />
                <CommandList
                  className="max-h-52 overflow-y-auto overscroll-contain no-scrollbar"
                  style={{
                    maxHeight: "13rem",
                    overflowY: "auto",
                    WebkitOverflowScrolling: "touch",
                  }}
                >
                  <CommandEmpty>Pelanggan tidak ditemukan.</CommandEmpty>
                  {customers.map((customer: User) => {
                    const customerValue = customer.id.toString();
                    const isSelected = initialData.customer_id === customerValue;

                    return (
                      <CommandItem
                        key={customer.id}
                        value={`${customer.name} ${customer.phone}`}
                        onSelect={() => {
                          onChange({
                            ...initialData,
                            customer_id: customerValue,
                            wifi_package_id: "",
                          });
                          setIsCustomerDropdownOpen(false);
                        }}
                        className="cursor-pointer"
                      >
                        <Check
                          className={cn("mr-2 h-4 w-4", isSelected ? "opacity-100" : "opacity-0")}
                        />
                        <span className="truncate">
                          {customer.name} - {customer.phone}
                        </span>
                      </CommandItem>
                    );
                  })}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Paket Langganan</label>
        {!isEdit ? (
          <Input
            value={
              isSubLoading
                ? "Memuat paket langganan..."
                : selectedService
                  ? `${selectedService.name} - Rp ${selectedService.price.toLocaleString("id-ID")}`
                  : "Belum Berlangganan"
            }
            readOnly
            className="bg-muted text-foreground cursor-default"
          />
        ) : (
          <Select
            value={initialData.wifi_package_id}
            onValueChange={(val) => onChange({ ...initialData, wifi_package_id: val })}
            required
          >
            <SelectTrigger>
              <SelectValue placeholder="Pilih Paket Langganan" />
            </SelectTrigger>
            <SelectContent>
              {packages.map((s: WifiPackage) => (
                <SelectItem key={s.id} value={s.id.toString()}>
                  {s.name} - Rp {s.price.toLocaleString("id-ID")}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        )}
      </div>

      <div className="space-y-2">
        <label className="text-sm font-medium">Metode Bayar</label>
        <Select
          value={initialData.payment_method}
          onValueChange={(val) => onChange({ ...initialData, payment_method: val })}
          required
        >
          <SelectTrigger>
            <SelectValue placeholder="Pilih Metode Bayar" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="Cash">Cash</SelectItem>
            <SelectItem value="BCA">BCA</SelectItem>
            <SelectItem value="Dana">Dana</SelectItem>
            <SelectItem value="Qris">Qris</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {lockMessage && (
        <div
          className={`p-4 rounded-lg text-xs border ${isLocked && !isSubLoading ? "bg-red-50 text-red-700 border-red-200" : "bg-muted/50 text-muted-foreground"}`}
        >
          {lockMessage}
        </div>
      )}

      {selectedService && !isLocked && (
        <div className="p-4 rounded-lg bg-muted/50 space-y-2 text-sm border">
          <div className="flex justify-between">
            <span className="text-muted-foreground">Tagihan:</span>
            <span>Rp {packagePrice.toLocaleString("id-ID")}</span>
          </div>
          <div className="flex justify-between">
            <span className="text-muted-foreground">PPN 11%:</span>
            <span>Rp {ppn.toLocaleString("id-ID")}</span>
          </div>
          <div className="flex justify-between font-bold text-base border-t pt-2 mt-2">
            <span>Total Pembayaran:</span>
            <span>Rp {totalAmount.toLocaleString("id-ID")}</span>
          </div>
        </div>
      )}

      <div className="flex justify-end pt-2">
        <Button
          type="submit"
          disabled={
            isSubmitting ||
            isLocked ||
            !initialData.customer_id ||
            !initialData.wifi_package_id ||
            !initialData.payment_method
          }
        >
          {isSubmitting ? "Loading..." : submitLabel}
        </Button>
      </div>
    </form>
  );
}
