import { NextResponse } from "next/server";
import { fetchGitHubDashboard } from "@/lib/github";

export const revalidate = 300;

export async function GET() {
  const username = process.env.GITHUB_USERNAME ?? "aminuolawale";
  try {
    const data = await fetchGitHubDashboard(username);
    return NextResponse.json(data);
  } catch (err) {
    console.error("GitHub API error:", err);
    return NextResponse.json({ error: "Failed to fetch GitHub data" }, { status: 500 });
  }
}
