import { NextResponse } from "next/server";
import { defaultHeroAds } from "@/lib/data";
import { supabaseRequest } from "@/lib/supabase-server";
import type { HeroAd } from "@/lib/types";

export const dynamic = "force-dynamic";
type AdRow = { id: string; payload: HeroAd[] };

export async function GET() {
  try {
    const rows = await supabaseRequest<AdRow[]>("specials?id=eq.ads&select=id,payload");
    return NextResponse.json(Array.isArray(rows[0]?.payload) ? rows[0].payload : defaultHeroAds);
  } catch { return NextResponse.json({ error: "Could not load ads" }, { status: 503 }); }
}

export async function PUT(request: Request) {
  try {
    const ads = (await request.json()) as HeroAd[];
    await supabaseRequest("specials", { method: "POST", headers: { Prefer: "resolution=merge-duplicates,return=minimal" }, body: JSON.stringify({ id: "ads", payload: ads }) });
    return NextResponse.json(ads);
  } catch { return NextResponse.json({ error: "Could not save ads" }, { status: 503 }); }
}
