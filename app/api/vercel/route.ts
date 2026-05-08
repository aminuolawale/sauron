import { NextResponse } from "next/server";
import { fetchVercelDashboard } from "@/lib/vercel-api";

export const revalidate = 60;

export async function GET() {
  if (!process.env.VERCEL_TOKEN) {
    return NextResponse.json({ error: "VERCEL_TOKEN not configured" }, { status: 503 });
  }
  try {
    const data = await fetchVercelDashboard();
    return NextResponse.json(data);
  } catch (err) {
    console.error("Vercel API error:", err);
    return NextResponse.json({ error: "Failed to fetch Vercel data" }, { status: 500 });
  }
}
