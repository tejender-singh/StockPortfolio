import { NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase.server";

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
