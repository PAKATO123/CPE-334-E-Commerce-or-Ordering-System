import { SessionUser, LoginCredentials, ChangePasswordPayload } from "./types/auth";

export const API_BASE_URL = import.meta.env.VITE_API_URL ?? "";

export async function accountsApi(): Promise<SessionUser[]>;
export async function accountsApi(path: string, method: "POST" | "PATCH", body: object): Promise<SessionUser>;
export async function accountsApi(path = "", method = "GET", body?: object) {
  const response = await fetch(`${API_BASE_URL}/api/users${path}`, {
    method, credentials: "include",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });
  const result = await response.json();
  if (!response.ok) throw new Error(result.error?.message || "Account request failed.");
  return result.data;
}

// ---------------------------------------------------------------------------
// Authentication & Session API Calls
// ---------------------------------------------------------------------------

export async function loginApi(credentials: LoginCredentials): Promise<{ user: SessionUser }> {
  const res = await fetch(`${API_BASE_URL}/api/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(credentials),
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Invalid credentials.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

export async function logoutApi(): Promise<void> {
  const res = await fetch(`${API_BASE_URL}/api/auth/logout`, {
    method: "POST",
    credentials: "include",
  });

  if (!res.ok) {
    const json = await res.json().catch(() => ({}));
    throw new Error(json.error?.message || "Logout failed.");
  }
}

export async function getMeApi(): Promise<{ user: SessionUser }> {
  const res = await fetch(`${API_BASE_URL}/api/auth/me`, {
    method: "GET",
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Not authenticated.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

export async function changePasswordApi(payload: ChangePasswordPayload): Promise<{ user: SessionUser; message: string }> {
  const res = await fetch(`${API_BASE_URL}/api/auth/change-password`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Unable to change password.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

// ---------------------------------------------------------------------------
// Product Catalog & Inventory API Calls (F-02)
// ---------------------------------------------------------------------------

import { Product, CreateProductPayload, UpdateProductPayload, RestockResult } from "./types/product";

export async function getProductsApi(params?: {
  category?: string;
  search?: string;
  includeInactive?: boolean;
}): Promise<{ data: Product[] }> {
  const query = new URLSearchParams();
  if (params?.category && params.category !== "All") {
    query.set("category", params.category);
  }
  if (params?.search && params.search.trim()) {
    query.set("search", params.search.trim());
  }
  if (params?.includeInactive) {
    query.set("includeInactive", "true");
  }

  const qs = query.toString() ? `?${query.toString()}` : "";
  const res = await fetch(`${API_BASE_URL}/api/products${qs}`, {
    method: "GET",
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Failed to fetch products.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

export async function createProductApi(payload: CreateProductPayload): Promise<{ data: Product }> {
  const res = await fetch(`${API_BASE_URL}/api/products`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Failed to create product.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

export async function updateProductApi(id: number, payload: UpdateProductPayload): Promise<{ data: Product }> {
  const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Failed to update product.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

export async function restockProductApi(id: number, quantity: number): Promise<{ data: RestockResult }> {
  const res = await fetch(`${API_BASE_URL}/api/products/${id}/restock`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ quantity }),
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Failed to restock product.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

export async function getProductByIdApi(id: number): Promise<{ data: Product }> {
  const res = await fetch(`${API_BASE_URL}/api/products/${id}`, {
    method: "GET",
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Product not found.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

export async function getCategoriesApi(): Promise<{ data: string[] }> {
  const res = await fetch(`${API_BASE_URL}/api/categories`, {
    method: "GET",
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Failed to fetch categories.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

// ---------------------------------------------------------------------------
// Order Management API Calls (F-03, F-04)
// ---------------------------------------------------------------------------

import { OrderData, CreateOrderPayload, OrderStatus, FulfillmentStatus, ProcessedOrderData } from "./types/order";

export async function createOrderApi(payload: CreateOrderPayload): Promise<{ data: OrderData }> {
  const res = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Failed to submit order.");
    error.status = res.status;
    error.code = json.error?.code;
    error.productId = json.error?.productId;
    error.sku = json.error?.sku;
    throw error;
  }
  return json;
}

export async function getMyOrdersApi(): Promise<{ data: OrderData[] }> {
  const res = await fetch(`${API_BASE_URL}/api/orders`, {
    method: "GET",
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Failed to fetch orders.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

export async function getOrderByIdApi(id: number | string): Promise<{ data: OrderData }> {
  const res = await fetch(`${API_BASE_URL}/api/orders/${id}`, {
    method: "GET",
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Failed to fetch order detail.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

export async function cancelOrderApi(
  id: number | string,
  reason?: string
): Promise<{ data: OrderData }> {
  const res = await fetch(`${API_BASE_URL}/api/orders/${id}/cancel`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ reason }),
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Failed to cancel order.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

export async function payOrderApi(
  id: number | string,
  paymentMethod: string
): Promise<{ data: OrderData }> {
  const res = await fetch(`${API_BASE_URL}/api/orders/${id}/pay`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ paymentMethod }),
    credentials: "include",
  });

  const json = await res.json();
  if (!res.ok) {
    const error: any = new Error(json.error?.message || "Failed to process payment.");
    error.status = res.status;
    error.code = json.error?.code;
    throw error;
  }
  return json;
}

// Operator queue and fulfillment (F-05).
export async function getOperatorOrdersApi(
  status?: OrderStatus,
  signal?: AbortSignal
): Promise<{ data: OrderData[] }> {
  const query = status ? `?${new URLSearchParams({ status })}` : "";
  const res = await fetch(`${API_BASE_URL}/api/operator/orders${query}`, {
    credentials: "include",
    signal,
  });
  const json = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(json.error?.message || "Failed to fetch operator orders."), {
      status: res.status,
      code: json.error?.code,
    });
  }
  return json;
}

export async function processOperatorOrderApi(
  id: number,
  status: FulfillmentStatus
): Promise<{ data: ProcessedOrderData }> {
  const res = await fetch(`${API_BASE_URL}/api/operator/orders/${id}/status`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    credentials: "include",
    body: JSON.stringify({ status }),
  });
  const json = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(json.error?.message || "Failed to process order."), {
      status: res.status,
      code: json.error?.code,
    });
  }
  return json;
}

export interface SalesSummaryData {
  totalRevenue: string;
  totalOrders: number;
  averageOrderValue: string;
  statusCounts: {
    PENDING: number;
    ACCEPTED: number;
    PACKED: number;
    SHIPPED: number;
    CANCELLED: number;
    REJECTED: number;
  };
  paymentStatusCounts: {
    UNPAID: number;
    PAID: number;
    REFUNDED: number;
    VOID: number;
  };
}

export interface TurnaroundMetricsData {
  shippedOrderCount: number;
  averageTurnaroundHours: number;
  averageTurnaroundMinutes: number;
  fastestTurnaroundMinutes: number;
  slowestTurnaroundMinutes: number;
}

export async function getSalesSummaryApi(
  startDate?: string,
  endDate?: string
): Promise<{ data: SalesSummaryData }> {
  const params = new URLSearchParams();
  if (startDate) params.set("startDate", startDate);
  if (endDate) params.set("endDate", endDate);
  const qs = params.toString() ? `?${params.toString()}` : "";
  const res = await fetch(`${API_BASE_URL}/api/reports/sales-summary${qs}`, {
    method: "GET",
    credentials: "include",
  });
  const json = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(json.error?.message || "Failed to fetch sales summary."), {
      status: res.status,
      code: json.error?.code,
    });
  }
  return json;
}

export async function getTurnaroundMetricsApi(): Promise<{ data: TurnaroundMetricsData }> {
  const res = await fetch(`${API_BASE_URL}/api/reports/turnaround`, {
    method: "GET",
    credentials: "include",
  });
  const json = await res.json();
  if (!res.ok) {
    throw Object.assign(new Error(json.error?.message || "Failed to fetch turnaround metrics."), {
      status: res.status,
      code: json.error?.code,
    });
  }
  return json;
}
