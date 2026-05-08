"use client";

import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { GitCommitHorizontal, GitFork, Star, TrendingUp, TrendingDown, ExternalLink } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "./stat-card";
import type { GitHubDashboard } from "@/lib/github";

function formatNum(n: number) {
  if (n >= 1000) return `${(n / 1000).toFixed(1)}k`;
  return String(n);
}

export function GitHubPanel() {
  const [data, setData] = useState<GitHubDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/github")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch(() => setError("Network error"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="max-w-6xl mx-auto px-6 py-14">
      <div className="flex items-baseline gap-4 mb-10">
        <span className="font-mono text-xs text-neutral-400 uppercase tracking-widest">01.</span>
        <h2 className="text-2xl font-semibold tracking-tight">GitHub</h2>
      </div>

      {loading && <GitHubSkeleton />}
      {error && (
        <div className="border border-neutral-200 p-6 font-mono text-sm text-neutral-400">
          {error}. Set GITHUB_TOKEN in your .env.local.
        </div>
      )}
      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-neutral-200 mb-10">
            <div className="bg-white">
              <StatCard label="Repositories" value={data.stats.totalRepos} />
            </div>
            <div className="bg-white">
              <StatCard label="Total Stars" value={data.stats.totalStars} />
            </div>
            <div className="bg-white">
              <StatCard
                label="Lines Added (4w)"
                value={`+${formatNum(data.stats.totalAdditions)}`}
              />
            </div>
            <div className="bg-white">
              <StatCard
                label="Lines Removed (4w)"
                value={`-${formatNum(data.stats.totalDeletions)}`}
              />
            </div>
          </div>

          <Tabs defaultValue="repos">
            <TabsList className="bg-transparent border-b border-neutral-200 rounded-none w-full justify-start gap-0 h-auto p-0 mb-8">
              {["repos", "commits", "stats"].map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="font-mono text-xs uppercase tracking-widest rounded-none border-b-2 border-transparent data-[state=active]:border-neutral-900 data-[state=active]:bg-transparent data-[state=active]:text-neutral-900 text-neutral-400 px-4 py-3 hover:text-neutral-900 transition-colors"
                >
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="repos">
              <div className="divide-y divide-neutral-200 border border-neutral-200">
                {data.repos.map((repo) => (
                  <div key={repo.name} className="flex items-start justify-between px-5 py-4 hover:bg-neutral-50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <a
                          href={repo.html_url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="font-mono text-sm font-medium hover:underline underline-offset-2 flex items-center gap-1.5"
                        >
                          {repo.name}
                          <ExternalLink className="w-3 h-3 text-neutral-400" />
                        </a>
                        {repo.language && (
                          <span className="font-mono text-xs text-neutral-400 border border-neutral-200 px-1.5 py-0.5">
                            {repo.language}
                          </span>
                        )}
                      </div>
                      {repo.description && (
                        <p className="text-sm text-neutral-500 truncate max-w-lg">{repo.description}</p>
                      )}
                    </div>
                    <div className="flex items-center gap-5 ml-6 shrink-0">
                      <div className="flex items-center gap-1.5 font-mono text-xs text-neutral-400">
                        <Star className="w-3.5 h-3.5" />
                        {repo.stargazers_count}
                      </div>
                      <div className="font-mono text-xs text-neutral-400">
                        {repo.pushed_at
                          ? formatDistanceToNow(new Date(repo.pushed_at), { addSuffix: true })
                          : "—"}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="commits">
              <div className="divide-y divide-neutral-200 border border-neutral-200">
                {data.recentCommits.length === 0 && (
                  <div className="px-5 py-8 font-mono text-sm text-neutral-400 text-center">
                    No commits in the last 30 days.
                  </div>
                )}
                {data.recentCommits.map((c) => (
                  <div key={`${c.repo}-${c.sha}`} className="flex items-start gap-4 px-5 py-4 hover:bg-neutral-50 transition-colors">
                    <GitCommitHorizontal className="w-4 h-4 text-neutral-400 mt-0.5 shrink-0" />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-baseline gap-2 mb-0.5">
                        <span className="font-mono text-xs text-neutral-400 shrink-0">{c.repo}</span>
                        <span className="font-mono text-xs text-neutral-300">·</span>
                        <span className="font-mono text-xs text-neutral-400">{c.sha}</span>
                      </div>
                      <a
                        href={c.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-sm hover:underline underline-offset-2 text-neutral-900 line-clamp-1"
                      >
                        {c.message}
                      </a>
                    </div>
                    <div className="font-mono text-xs text-neutral-400 shrink-0">
                      {c.date ? formatDistanceToNow(new Date(c.date), { addSuffix: true }) : "—"}
                    </div>
                  </div>
                ))}
              </div>
            </TabsContent>

            <TabsContent value="stats">
              <div className="divide-y divide-neutral-200 border border-neutral-200">
                {data.repoStats.length === 0 && (
                  <div className="px-5 py-8 font-mono text-sm text-neutral-400 text-center">
                    No stats available.
                  </div>
                )}
                {data.repoStats.map((s) => (
                  <div key={s.repo} className="flex items-center justify-between px-5 py-4 hover:bg-neutral-50 transition-colors">
                    <span className="font-mono text-sm">{s.repo}</span>
                    <div className="flex items-center gap-6">
                      <div className="flex items-center gap-1.5 font-mono text-xs text-neutral-600">
                        <GitFork className="w-3.5 h-3.5" />
                        {s.commits} commits
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-xs text-emerald-600">
                        <TrendingUp className="w-3.5 h-3.5" />
                        +{formatNum(s.additions)}
                      </div>
                      <div className="flex items-center gap-1.5 font-mono text-xs text-red-500">
                        <TrendingDown className="w-3.5 h-3.5" />
                        -{formatNum(s.deletions)}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {Object.keys(data.stats.languages).length > 0 && (
                <div className="mt-10">
                  <p className="font-mono text-xs text-neutral-400 uppercase tracking-widest mb-5">
                    Languages
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {Object.entries(data.stats.languages)
                      .sort((a, b) => b[1] - a[1])
                      .map(([lang, count]) => (
                        <div
                          key={lang}
                          className="border border-neutral-200 px-3 py-1.5 font-mono text-xs flex items-center gap-2"
                        >
                          <span className="text-neutral-900">{lang}</span>
                          <span className="text-neutral-400">{count}</span>
                        </div>
                      ))}
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>
        </>
      )}
    </section>
  );
}

function GitHubSkeleton() {
  return (
    <div className="space-y-8">
      <div className="grid grid-cols-4 gap-px bg-neutral-200">
        {[...Array(4)].map((_, i) => (
          <div key={i} className="bg-white p-5">
            <Skeleton className="h-3 w-24 mb-4" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
      <div className="border border-neutral-200 divide-y divide-neutral-200">
        {[...Array(6)].map((_, i) => (
          <div key={i} className="px-5 py-4">
            <Skeleton className="h-4 w-48 mb-2" />
            <Skeleton className="h-3 w-72" />
          </div>
        ))}
      </div>
    </div>
  );
}
