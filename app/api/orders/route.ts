import { NextResponse } from "next/server";
import { supabaseRequest } from "@/lib/supabase-server";
import type { Order } from "@/lib/types";

export const dynamic = "force-dynamic";

type OrderRow = {
  id: string;
  status: Order["status"];
  payload: Order;
  created_at: string;
};

function isCompleteOrder(value: unknown): value is Order {
  if (!value || typeof value !== "object") return false;
  const order = value as Partial<Order>;
  return (
    typeof order.orderNumber === "string" &&
    (order.fulfillmentType === "pickup" || order.fulfillmentType === "delivery") &&
    Array.isArray(order.lines) &&
    Boolean(order.customer) &&
    typeof order.grandTotal === "number"
  );
}

export async function GET() {
  try {
    const rows = await supabaseRequest<OrderRow[]>("orders?select=id,status,payload,created_at&order=created_at.desc");
    const orders = rows.flatMap((row) => {
      if (!isCompleteOrder(row.payload)) return [];
      return [{ ...row.payload, id: row.id, status: row.status, createdAt: row.created_at }];
    });
    return NextResponse.json(orders);
  } catch {
    return NextResponse.json({ error: "Could not load orders" }, { status: 503 });
  }
}

export async function POST(request: Request) {
  try {
    const order = (await request.json()) as Order;
    await supabaseRequest("orders", {
      method: "POST",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ id: order.id, status: order.status, payload: order, created_at: order.createdAt })
    });
    return NextResponse.json(order, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Could not create order" }, { status: 503 });
  }
}

export async function PATCH(request: Request) {
  try {
    const order = (await request.json()) as Order;
    await supabaseRequest(`orders?id=eq.${encodeURIComponent(order.id)}`, {
      method: "PATCH",
      headers: { Prefer: "return=minimal" },
      body: JSON.stringify({ status: order.status, payload: order })
    });
    return NextResponse.json(order);
  } catch {
    return NextResponse.json({ error: "Could not update order" }, { status: 503 });
  }
}
