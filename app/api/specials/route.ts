import { NextResponse } from "next/server";
import { defaultSpecials } from "@/lib/data";
import { supabaseRequest } from "@/lib/supabase-server";
import type { SpecialsConfig } from "@/lib/types";

export const dynamic = "force-dynamic";

type SpecialsRow = {
  id: string;
  payload: SpecialsConfig;
};

export async function GET() {
  try {
    const rows = await supabaseRequest<SpecialsRow[]>("specials?id=eq.home&select=id,payload");
    return NextResponse.json(rows[0]?.payload ?? defaultSpecials);
  } catch {
    return NextResponse.json({ error: "Could not load specials" }, { status: 503 });
  }
}

export async function PUT(request: Request) {
  try {
    const specials = (await request.json()) as SpecialsConfig;
    await supabaseRequest("specials", {
      method: "POST",
      headers: { Prefer: "resolution=merge-duplicates,return=minimal" },
      body: JSON.stringify({ id: "home", payload: specials })
    });
    return NextResponse.json(specials);
  } catch {
    return NextResponse.json({ error: "Could not save specials" }, { status: 503 });
  }
}
