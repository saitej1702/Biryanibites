import { NextResponse } from "next/server";
import { menuItems } from "@/lib/data";
import { supabaseRequest } from "@/lib/supabase-server";
import type { MenuItem } from "@/lib/types";

export const dynamic = "force-dynamic";

type MenuRow = { id: string; payload: MenuItem[] };

export async function GET() {
  try {
    const rows = await supabaseRequest<MenuRow[]>("specials?id=eq.menu&select=id,payload");
    return NextResponse.json(Array.isArray(rows[0]?.payload) ? rows[0].payload : menuItems);
  } catch {
    return NextResponse.json({ error: "Could not load menu" }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  try {
    const menu = (await request.json()) as MenuItem[];
    if (!Array.isArray(menu)) return NextResponse.json({ error: "Invalid menu" }, { status: 400 });
    await supabaseRequest("specials", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ id: "menu", payload: menu })
    });
    return NextResponse.json(menu);
  } catch {
    return NextResponse.json({ error: "Could not save menu" }, { status: 503 });
  }
}
