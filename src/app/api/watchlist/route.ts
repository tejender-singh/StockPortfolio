import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase.server";

export async function GET() {
  const supabaseAdmin = getSupabaseAdmin();
  const { data, error } = await supabaseAdmin
    .from("watchlist")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ watchlist: data ?? [] });
}

export async function POST(request: Request) {
  const supabaseAdmin = getSupabaseAdmin();
  const body = await request.json();

  const { ticker, exchange = "NSE", buy_price } = body;

  if (!ticker) {
    return NextResponse.json({ error: "ticker is required" }, { status: 400 });
  }

  if (!["NSE", "BSE"].includes(exchange)) {
    return NextResponse.json({ error: "exchange must be NSE or BSE" }, { status: 400 });
  }

  if (buy_price !== undefined && buy_price !== null && buy_price <= 0) {
    return NextResponse.json({ error: "buy_price must be greater than 0" }, { status: 400 });
  }

  const { data, error } = await supabaseAdmin
    .from("watchlist")
    .upsert(
      [{ ticker: ticker.toUpperCase(), exchange, buy_price: buy_price ?? null }],
      { onConflict: ["ticker", "exchange"] }
    )
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ watchlistItem: data }, { status: 201 });
}
