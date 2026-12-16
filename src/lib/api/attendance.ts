import apiClient from "../api-client";

export interface AttendanceRecord {
  id: number;
  user_id: number;
  user?: {
    id: number;
    name: string;
    phone: string;
  };
  date: string;
  clock_in: string | null;
  clock_out: string | null;
  grade: string;
  status: string;
  notes: string | null;
  created_at: string;
}

export interface AttendanceActionResponse {
  message: string;
}

export const clockInApi = async (lat: number, lng: number): Promise<AttendanceActionResponse> => {
  const response = await apiClient.post<AttendanceActionResponse>("/employee/attendance/clock-in", {
    lat,
    lng,
  });
  return response.data;
};

export const clockOutApi = async (lat: number, lng: number): Promise<AttendanceActionResponse> => {
  const response = await apiClient.post<AttendanceActionResponse>(
    "/employee/attendance/clock-out",
    { lat, lng },
  );
  return response.data;
};

export const requestIzinApi = async (notes: string): Promise<AttendanceActionResponse> => {
  const response = await apiClient.post<AttendanceActionResponse>("/employee/attendance/izin", {
    notes,
  });
  return response.data;
};

export const getTodayAttendanceApi = async () => {
  const response = await apiClient.get("/employee/attendance/today");
  return response.data.data as AttendanceRecord | null;
};

export const getAttendanceHistoryApi = async () => {
  const response = await apiClient.get("/employee/attendance/history");
  return response.data.data as AttendanceRecord[];
};

export const getAllAttendanceApi = async () => {
  const response = await apiClient.get("/admin/attendance/");
  return response.data.data as AttendanceRecord[];
};

export interface UpdateAttendanceInput {
  clock_in?: string | null;
  clock_out?: string | null;
  grade?: string;
  status?: string;
  notes?: string | null;
}

export interface CreateManualAttendanceInput {
  user_id: number;
  date: string;
  clock_in?: string;
  clock_out?: string;
  grade?: string;
  status?: "Hadir" | "Proses" | "Izin";
  notes?: string;
}

export const createManualAttendanceApi = async (data: CreateManualAttendanceInput) => {
  const response = await apiClient.post<{
    message: string;
    data: AttendanceRecord;
  }>("/admin/attendance/manual", data);
  return response.data;
};

export const updateAttendanceApi = async (id: number, data: UpdateAttendanceInput) => {
  const response = await apiClient.put(`/admin/attendance/${id}`, data);
  return response.data.data as AttendanceRecord;
};
