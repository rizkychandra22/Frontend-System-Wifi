import { apiClient } from "../api-client";
import type { User } from "./users";
import type { WifiPackage } from "./wifi_package";

export interface Payment {
  id: number;
  customer_id: number;
  customer?: User;
  wifi_package_id: number;
  wifi_package?: WifiPackage;
  package_price: number;
  ppn: number;
  total_amount: number;
  payment_method: string;
  status: string;
  invoice_number?: string;
  created_by_id?: number;
  created_by?: User;
  created_at: string;
  updated_at: string;
}

export interface CurrentBill {
  customer_id: number;
  subscription_id: number;
  wifi_package: WifiPackage;
  billing_period: string;
  billing_day: number;
  payment_window_start: string;
  payment_window_end: string;
  package_price: number;
  ppn: number;
  total_amount: number;
  status: "unpaid" | "pending" | "rejected" | "paid" | "window_closed" | string;
  can_submit: boolean;
  submission_id?: number;
  rejection_reason?: string;
}

export interface PaymentSubmission {
  id: number;
  customer_id: number;
  subscription_id: number;
  billing_period: string;
  wifi_package_id: number;
  package_price: number;
  ppn: number;
  total_amount: number;
  payment_method: string;
  status: string;
  customer?: User;
  wifi_package?: WifiPackage;
  reviewed_by?: User;
  proof_path?: string;
  rejection_reason?: string | null;
  reviewed_at?: string | null;
  payment_id?: number | null;
  created_at?: string | null;
  updated_at?: string | null;
}

export interface CreatePaymentSubmissionResponse {
  message: string;
  data: PaymentSubmission;
}

export interface ReviewPaymentSubmissionResponse {
  message: string;
  data: PaymentSubmission;
}

export const paymentApi = {
  getCurrentBill: async (): Promise<CurrentBill | null> => {
    const response = await apiClient.get<{ data: CurrentBill | null }>("/payments/current-bill");
    return response.data.data;
  },
  createPaymentSubmission: async (data: {
    payment_method: string;
    proof: File;
  }): Promise<CreatePaymentSubmissionResponse> => {
    const formData = new FormData();
    formData.append("payment_method", data.payment_method);
    formData.append("proof", data.proof);

    const response = await apiClient.post<CreatePaymentSubmissionResponse>(
      "/payments/current-bill/submissions",
      formData,
      { headers: { "Content-Type": "multipart/form-data" } },
    );
    return response.data;
  },
  getPaymentSubmissions: async (status?: string): Promise<PaymentSubmission[]> => {
    const response = await apiClient.get<{ data: PaymentSubmission[] }>("/payments/submissions", {
      params: status ? { status } : undefined,
    });
    return response.data.data;
  },
  getPaymentSubmissionProof: async (id: number): Promise<Blob> => {
    const response = await apiClient.get<Blob>(`/payments/submissions/${id}/proof`, {
      responseType: "blob",
    });
    return response.data;
  },
  reviewPaymentSubmission: async (
    id: number,
    data: { status: "approved" | "rejected"; rejection_reason?: string },
  ): Promise<ReviewPaymentSubmissionResponse> => {
    const response = await apiClient.patch<ReviewPaymentSubmissionResponse>(
      `/payments/submissions/${id}/review`,
      data,
    );
    return response.data;
  },
  getAllPayments: async (): Promise<Payment[]> => {
    const response = await apiClient.get<{ data: Payment[] }>("/payments/invoice");
    return response.data.data;
  },
  createPayment: async (data: {
    customer_id: number;
    wifi_package_id: number;
    payment_method: string;
  }): Promise<Payment> => {
    const response = await apiClient.post<{ message: string; data: Payment }>(
      "/payments/invoice",
      data,
    );
    return response.data.data;
  },
  updatePayment: async (
    id: number,
    data: {
      customer_id: number;
      wifi_package_id: number;
      payment_method: string;
    },
  ): Promise<Payment> => {
    const response = await apiClient.put<{ message: string; data: Payment }>(
      `/payments/invoice/${id}`,
      data,
    );
    return response.data.data;
  },
  deletePayment: async (id: number): Promise<void> => {
    await apiClient.delete(`/payments/invoice/${id}`);
  },
  getCustomerPayments: async (customerId: number | string): Promise<Payment[]> => {
    const response = await apiClient.get<{ data: Payment[] }>(`/payments/history/${customerId}`);
    return response.data.data;
  },
};
