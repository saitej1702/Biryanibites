import { defaultSpecials } from "@/lib/data";
import type { Order, SpecialsConfig } from "@/lib/types";

function readLocalOrders() {
  if (typeof window === "undefined") return [] as Order[];
  return JSON.parse(localStorage.getItem("biryani-bites-orders") ?? "[]") as Order[];
}

function writeLocalOrders(orders: Order[]) {
  if (typeof window !== "undefined") {
    localStorage.setItem("biryani-bites-orders", JSON.stringify(orders));
  }
}

function readLocalSpecials() {
  if (typeof window === "undefined") return defaultSpecials;
  return JSON.parse(localStorage.getItem("biryani-bites-specials") ?? JSON.stringify(defaultSpecials)) as SpecialsConfig;
}

function writeLocalSpecials(specials: SpecialsConfig) {
  if (typeof window !== "undefined") {
    localStorage.setItem("biryani-bites-specials", JSON.stringify(specials));
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const response = await fetch(path, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(init?.headers ?? {})
    }
  });

  if (!response.ok) throw new Error(`Shared data request failed: ${response.status}`);
  return (await response.json()) as T;
}

export async function loadOrders(): Promise<Order[]> {
  try {
    const orders = await request<Order[]>("/api/orders");
    writeLocalOrders(orders);
    return orders;
  } catch {
    return readLocalOrders();
  }
}

export async function createOrder(order: Order) {
  const nextLocalOrders = [order, ...readLocalOrders()];
  writeLocalOrders(nextLocalOrders);

  try {
    await request<Order>("/api/orders", {
      method: "POST",
      body: JSON.stringify(order)
    });
  } catch {
    // Local storage preserves the order during offline or initial setup testing.
  }
}

export async function updateOrder(order: Order) {
  const nextLocalOrders = readLocalOrders().map((entry) => (entry.id === order.id ? order : entry));
  writeLocalOrders(nextLocalOrders);

  try {
    await request<Order>("/api/orders", {
      method: "PATCH",
      body: JSON.stringify(order)
    });
  } catch {
    // The dashboard remains usable if the connection is temporarily unavailable.
  }
}

export async function loadSpecials(): Promise<SpecialsConfig> {
  try {
    const specials = await request<SpecialsConfig>("/api/specials");
    writeLocalSpecials(specials);
    return specials;
  } catch {
    return readLocalSpecials();
  }
}

export async function saveSpecials(specials: SpecialsConfig) {
  writeLocalSpecials(specials);

  try {
    await request<SpecialsConfig>("/api/specials", {
      method: "PUT",
      body: JSON.stringify(specials)
    });
  } catch {
    // Keep the local copy until Supabase is ready or connectivity returns.
  }
}
