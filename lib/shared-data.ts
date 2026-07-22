import { defaultHeroAds, defaultSpecials, menuItems } from "@/lib/data";
import type { HeroAd, MenuItem, Order, SpecialsConfig } from "@/lib/types";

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

function readLocalMenu() {
  if (typeof window === "undefined") return menuItems;
  return JSON.parse(localStorage.getItem("biryani-bites-menu") ?? JSON.stringify(menuItems)) as MenuItem[];
}

function writeLocalMenu(menu: MenuItem[]) {
  if (typeof window !== "undefined") localStorage.setItem("biryani-bites-menu", JSON.stringify(menu));
}

function readLocalAds() {
  if (typeof window === "undefined") return defaultHeroAds;
  return JSON.parse(localStorage.getItem("biryani-bites-ads") ?? JSON.stringify(defaultHeroAds)) as HeroAd[];
}

function writeLocalAds(ads: HeroAd[]) {
  if (typeof window !== "undefined") localStorage.setItem("biryani-bites-ads", JSON.stringify(ads));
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

export async function loadMenu(): Promise<MenuItem[]> {
  try {
    const menu = await request<MenuItem[]>("/api/menu");
    writeLocalMenu(menu);
    return menu;
  } catch {
    return readLocalMenu();
  }
}

export async function saveMenu(menu: MenuItem[]) {
  writeLocalMenu(menu);
  try {
    await request<MenuItem[]>("/api/menu", { method: "PUT", body: JSON.stringify(menu) });
  } catch {
    // Preserve the editor changes locally while connectivity is unavailable.
  }
}

export async function loadAds(): Promise<HeroAd[]> {
  try {
    const ads = await request<HeroAd[]>("/api/ads");
    writeLocalAds(ads);
    return ads;
  } catch { return readLocalAds(); }
}

export async function saveAds(ads: HeroAd[]) {
  writeLocalAds(ads);
  try { await request<HeroAd[]>("/api/ads", { method: "PUT", body: JSON.stringify(ads) }); } catch { /* Local fallback. */ }
}
