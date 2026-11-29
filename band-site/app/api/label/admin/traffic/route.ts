import { NextResponse } from "next/server";
import { requireLabelAdmin } from "@/lib/label-auth";
import { getTrafficSummary } from "@/lib/tracker";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  try {
    await requireLabelAdmin();
    const url = new URL(request.url);
    const requested = Number(url.searchParams.get("hours") || 24);
    const hours = Number.isFinite(requested) ? Math.max(1, Math.min(Math.round(requested), 720)) : 24;
    const traffic = await getTrafficSummary(hours);
    return NextResponse.json({ traffic });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Traffic analytics failed.";
    const status = /login|required|access/i.test(message) ? 401 : 500;
    return NextResponse.json({ error: message }, { status });
  }
}
