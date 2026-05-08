import { Nav } from "@/components/nav";
import { GitHubPanel } from "@/components/github-panel";
import { VercelPanel } from "@/components/vercel-panel";

export default function HomePage() {
  return (
    <>
      <Nav />
      <main className="flex-1">
        <div className="max-w-6xl mx-auto px-6 pt-16 pb-4">
          <h1 className="text-4xl font-semibold tracking-tight mb-2">
            Project Monitor
          </h1>
          <p className="text-neutral-500 text-sm">
            Real-time overview of GitHub activity and Vercel deployments.
          </p>
        </div>
        <GitHubPanel />
        <VercelPanel />
      </main>
      <footer className="border-t border-neutral-200 px-6 py-5">
        <div className="max-w-6xl mx-auto font-mono text-xs text-neutral-400 flex items-center justify-between">
          <span>Sauron</span>
          <span>©{new Date().getFullYear()}</span>
        </div>
      </footer>
    </>
  );
}
