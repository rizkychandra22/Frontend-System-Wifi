import { useEffect, useState } from "react";
import type { AxiosError } from "axios";
import { getUser, getUserData } from "@/lib/auth-utils";
import { paymentApi, type Payment } from "@/lib/api/payment";
import { parseErrorMessage, type ApiErrorResponse } from "@/lib/api-error";
import { PaymentDetail } from "@/features/payment/detail";
import { CustomerPaymentSubmission } from "@/features/payment/customer-payment-submission";
import { useAllPayments } from "@/hooks/use-payments";
import { useAllSubscriptions } from "@/hooks/use-subscriptions";
import { Input } from "@/components/ui/input";
import { Plus, Search } from "lucide-react";
import { PaymentTable } from "@/features/payment/table";
import { PaymentSubmissionTable } from "@/features/payment/submission-table";
import { PaymentActions, type ActionState } from "@/features/payment/actions";
import { SubscriptionTable } from "@/features/subscriptions/table";
import {
  SubscriptionActions,
  type SubscriptionActionState,
} from "@/features/subscriptions/actions";
import { Button as UIButton } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

export default function PaymentPage() {
  const isCustomer = getUserData()?.role?.toLowerCase() === "customer";

  return isCustomer ? <CustomerPaymentsPage /> : <ManagedPaymentsPage />;
}

function CustomerPaymentsPage() {
  const [payments, setPayments] = useState<Payment[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [selectedPayment, setSelectedPayment] = useState<Payment | null>(null);

  useEffect(() => {
    const fetchPayments = async () => {
      try {
        const user = getUser();
        if (!user) {
          setError("Silakan login kembali");
          return;
        }

        const data = await paymentApi.getCustomerPayments(user.id);
        setPayments(data);
      } catch (err) {
        setError(parseErrorMessage(err as AxiosError<ApiErrorResponse>));
      }
    };

    void fetchPayments();
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold tracking-tight">Riwayat Pembayaran</h2>
        <p className="text-sm text-muted-foreground">
          Daftar riwayat tagihan dan pembayaran paket WiFi Anda.
        </p>
      </div>

      <CustomerPaymentSubmission />

      {error ? (
        <div className="rounded-lg bg-destructive/10 p-4 text-destructive">{error}</div>
      ) : (
        <PaymentTable payments={payments} onView={setSelectedPayment} />
      )}

      <PaymentDetail
        payment={selectedPayment}
        isOpen={!!selectedPayment}
        onOpenChange={(open) => !open && setSelectedPayment(null)}
      />
    </div>
  );
}

function ManagedPaymentsPage() {
  const { data: payments = [] } = useAllPayments();
  const { subscriptions = [] } = useAllSubscriptions();

  const [activeTab, setActiveTab] = useState("subscriptions"); // Default ke Data Langganan
  const [searchQuery, setSearchQuery] = useState("");

  const [paymentAction, setPaymentAction] = useState<ActionState>({
    type: null,
    payment: null,
  });
  const [subAction, setSubAction] = useState<SubscriptionActionState>({
    type: null,
    subscription: null,
  });

  // Filter Data Langganan
  const filteredSubscriptions = subscriptions.filter((sub) => {
    const customerName = sub.customer?.name || "";
    const customerPhone = sub.customer?.phone || "";
    const query = searchQuery.toLowerCase();
    return customerName.toLowerCase().includes(query) || customerPhone.includes(query);
  });

  // Filter Riwayat Pembayaran
  const filteredPayments = payments.filter((payment) => {
    const customerName = payment.customer?.name || "";
    const customerMatch = customerName.toLowerCase().includes(searchQuery.toLowerCase());

    const invoiceNumber = payment.invoice_number || `INV-${payment.id.toString().padStart(4, "0")}`;
    const invoiceIdMatch = invoiceNumber.toLowerCase().includes(searchQuery.toLowerCase());

    return customerMatch || invoiceIdMatch;
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <div>
          <h2 className="text-2xl font-bold tracking-tight text-foreground">
            Data Langganan & Pembayaran
          </h2>
          <p className="text-muted-foreground text-sm">
            Kelola langganan, riwayat pembayaran, dan pengajuan bukti bayar pelanggan.
          </p>
        </div>
      </div>

      <div className="w-full">
        <div className="w-full border-b border-border">
          <Tabs
            value={activeTab}
            onValueChange={(val) => {
              setActiveTab(val);
              setSearchQuery("");
            }}
            className="w-full sm:w-auto relative"
          >
            <TabsList className="grid grid-cols-3 w-full sm:flex sm:w-auto h-auto p-0 bg-transparent sm:gap-6 justify-start rounded-none border-none">
              <TabsTrigger
                value="subscriptions"
                className="rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-1.5 font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-foreground text-[13px]"
              >
                Langganan
              </TabsTrigger>
              <TabsTrigger
                value="history"
                className="rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-1.5 font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-foreground text-[13px]"
              >
                Invoice
              </TabsTrigger>
              <TabsTrigger
                value="submissions"
                className="rounded-none border-b-2 border-transparent px-1 pb-2.5 pt-1.5 font-medium text-muted-foreground shadow-none data-[state=active]:border-primary data-[state=active]:text-primary data-[state=active]:bg-transparent data-[state=active]:shadow-none hover:text-foreground text-[13px]"
              >
                Pembayaran
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        <div className="flex flex-col lg:flex-row justify-between items-stretch lg:items-center gap-3 mt-4 mb-4">
          <div className="relative w-full lg:w-80">
            <Search className="absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder={
                activeTab === "subscriptions"
                  ? "Cari nama atau nomor HP..."
                  : activeTab === "history"
                    ? "Cari pelanggan atau invoice..."
                    : "Cari pelanggan atau paket..."
              }
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-9 h-8 bg-muted/50 border border-border/60 rounded-lg text-[13px] shadow-none focus:bg-background transition-colors"
            />
          </div>

          <div className="flex flex-row flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto">
            {activeTab === "subscriptions" ? (
              <UIButton
                size="sm"
                onClick={() => setSubAction({ type: "add", subscription: null })}
                className="h-8 px-3.5 rounded-lg text-[13px] font-medium shrink-0 shadow-sm w-full sm:w-auto flex-none"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Tambah Langganan
              </UIButton>
            ) : activeTab === "history" ? (
              <UIButton
                size="sm"
                onClick={() => setPaymentAction({ type: "add", payment: null })}
                className="h-8 px-3.5 rounded-lg text-[13px] font-medium shrink-0 shadow-sm w-full sm:w-auto flex-none"
              >
                <Plus className="h-3.5 w-3.5 mr-1" />
                Tambah Pembayaran
              </UIButton>
            ) : null}
          </div>
        </div>

        <Tabs value={activeTab} className="w-full">
          <TabsContent value="subscriptions" className="mt-0">
            <SubscriptionTable
              subscriptions={filteredSubscriptions}
              onEdit={(subscription) => setSubAction({ type: "edit", subscription })}
              onDelete={(subscription) => setSubAction({ type: "delete", subscription })}
            />
          </TabsContent>
          <TabsContent value="history" className="mt-0">
            <PaymentTable
              payments={filteredPayments}
              onView={(payment) => setPaymentAction({ type: "view", payment })}
              onEdit={(payment) => setPaymentAction({ type: "edit", payment })}
              onDelete={(payment) => setPaymentAction({ type: "delete", payment })}
            />
          </TabsContent>
          <TabsContent value="submissions" className="mt-0">
            <PaymentSubmissionTable searchQuery={searchQuery} />
          </TabsContent>
        </Tabs>
      </div>

      <PaymentActions
        actionState={paymentAction}
        onClose={() => setPaymentAction({ type: null, payment: null })}
      />

      <SubscriptionActions
        actionState={subAction}
        onClose={() => setSubAction({ type: null, subscription: null })}
      />
    </div>
  );
}
