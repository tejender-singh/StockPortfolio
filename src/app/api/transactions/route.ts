import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase.server";
import { oversells, type Transaction } from "@/lib/ledger";

export async function GET() {
  const supabaseAdmin = getSupabaseAdmin();
  const { data, error } = await supabaseAdmin
    .from("transactions")
    .select("*")
    .order("date", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ transactions: data ?? [] });
}

export async function POST(request: Request) {
  const body = await request.json();

  const { ticker, exchange, type, quantity, price, date } = body;

  if (!ticker || !exchange || !type || !quantity || !price || !date) {
    return NextResponse.json({ error: "All fields are required" }, { status: 400 });
  }

  if (!["BUY", "SELL"].includes(type)) {
    return NextResponse.json({ error: "type must be BUY or SELL" }, { status: 400 });
  }

  if (!(Number(quantity) > 0) || !(Number(price) > 0)) {
    return NextResponse.json({ error: "Quantity and price must be greater than 0" }, { status: 400 });
  }

  if (type === "SELL") {
    const { data: existing, error: readError } = await getSupabaseAdmin()
      .from("transactions")
      .select("*")
      .eq("ticker", ticker)
      .eq("exchange", exchange);

    if (readError) {
      return NextResponse.json({ error: readError.message }, { status: 500 });
    }

    const sale: Transaction = {
      id: "new",
      ticker,
      exchange,
      type,
      quantity: Number(quantity),
      price: Number(price),
      date,
      created_at: new Date().toISOString(),
    };

    if (oversells(existing ?? [], sale)) {
      return NextResponse.json(
        { error: "You can’t sell more shares than you held on that date, or than later sales need." },
        { status: 400 },
      );
    }
  }

  const { data, error } = await getSupabaseAdmin()
    .from("transactions")
    .insert([{ ticker, exchange, type, quantity, price, date }])
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ transaction: data }, { status: 201 });
}
