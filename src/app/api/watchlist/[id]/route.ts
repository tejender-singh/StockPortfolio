import { NextRequest, NextResponse } from "next/server";
import { getSupabaseAdmin } from "@/lib/supabase.server";

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabaseAdmin = getSupabaseAdmin();
  const { id } = await params;
  const body = await request.json();

  const { buy_price } = body;

  if (buy_price !== undefined && buy_price !== null && buy_price <= 0) {
    return NextResponse.json(
      { error: "buy_price must be greater than 0" },
      { status: 400 }
    );
  }

  const { data, error } = await supabaseAdmin
    .from("watchlist")
    .update({ buy_price: buy_price ?? null })
    .eq("id", id)
    .select()
    .single();

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  if (!data) {
    return NextResponse.json({ error: "Watchlist item not found" }, { status: 404 });
  }

  return NextResponse.json({ watchlistItem: data });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const supabaseAdmin = getSupabaseAdmin();
  const { id } = await params;

  const { error } = await supabaseAdmin.from("watchlist").delete().eq("id", id);

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  return NextResponse.json({ message: "Deleted" });
}
