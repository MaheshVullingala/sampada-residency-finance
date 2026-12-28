import { NextRequest, NextResponse } from "next/server";
import { supabaseAdmin } from "@/lib/supabaseAdmin";
import { signToken, RESIDENT_COOKIE } from "@/lib/auth";

export async function POST(req: NextRequest) {
  try {
    const { flat_no } = await req.json();
    const flatNo = String(flat_no || "").trim().toUpperCase();
    if (!flatNo) return NextResponse.json({ error: "Flat number is required" }, { status: 400 });

    const db = supabaseAdmin();
    const { data, error } = await db.from("flats").select("flat_no").eq("flat_no", flatNo).single();
    if (error || !data) return NextResponse.json({ error: "Please enter a valid flat number." }, { status: 401 });

    try { await db.from("resident_report_access").insert({ flat_no: data.flat_no }); } catch { /* access logging is best effort */ }

    const res = NextResponse.json({ ok: true });
    res.cookies.set(RESIDENT_COOKIE, signToken("resident", data.flat_no), {
      httpOnly: true, sameSite: "lax", secure: process.env.NODE_ENV === "production",
      path: "/", maxAge: 60 * 60 * 6,
    });
    return res;
  } catch {
    return NextResponse.json({ error: "Something went wrong. Please try again." }, { status: 500 });
  }
}
