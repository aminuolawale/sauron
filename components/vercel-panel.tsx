"use client";

import { useEffect, useState } from "react";
import { formatDistanceToNow } from "date-fns";
import { CheckCircle, XCircle, Clock, ExternalLink, AlertCircle, Loader2 } from "lucide-react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { StatCard } from "./stat-card";
import type { VercelDashboard, VercelDeployment } from "@/lib/vercel-api";

function DeploymentState({ state }: { state: string }) {
  const map: Record<string, { icon: React.ReactNode; label: string; className: string }> = {
    READY: {
      icon: <CheckCircle className="w-3.5 h-3.5" />,
      label: "Ready",
      className: "text-emerald-600",
    },
    ERROR: {
      icon: <XCircle className="w-3.5 h-3.5" />,
      label: "Error",
      className: "text-red-500",
    },
    BUILDING: {
      icon: <Loader2 className="w-3.5 h-3.5 animate-spin" />,
      label: "Building",
      className: "text-amber-500",
    },
    QUEUED: {
      icon: <Clock className="w-3.5 h-3.5" />,
      label: "Queued",
      className: "text-neutral-400",
    },
    CANCELED: {
      icon: <AlertCircle className="w-3.5 h-3.5" />,
      label: "Canceled",
      className: "text-neutral-400",
    },
  };
  const s = map[state] ?? { icon: <Clock className="w-3.5 h-3.5" />, label: state, className: "text-neutral-400" };
  return (
    <span className={`flex items-center gap-1.5 font-mono text-xs ${s.className}`}>
      {s.icon}
      {s.label}
    </span>
  );
}

function DeploymentRow({ d }: { d: VercelDeployment }) {
  const buildSecs = d.ready ? Math.round((d.ready - d.created) / 1000) : null;
  return (
    <div className="flex items-start justify-between px-5 py-4 hover:bg-neutral-50 transition-colors">
      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-1">
          <span className="font-mono text-sm font-medium">{d.name}</span>
          {d.target && (
            <span className="font-mono text-xs text-neutral-400 border border-neutral-200 px-1.5 py-0.5">
              {d.target}
            </span>
          )}
        </div>
        {d.errorMessage && (
          <p className="text-xs text-red-500 font-mono truncate max-w-lg">{d.errorMessage}</p>
        )}
        <a
          href={`https://${d.url}`}
          target="_blank"
          rel="noopener noreferrer"
          className="font-mono text-xs text-neutral-400 hover:text-neutral-600 flex items-center gap-1 mt-0.5"
        >
          {d.url}
          <ExternalLink className="w-2.5 h-2.5" />
        </a>
      </div>
      <div className="flex items-center gap-5 ml-6 shrink-0">
        <DeploymentState state={d.state} />
        {buildSecs !== null && (
          <span className="font-mono text-xs text-neutral-400">{buildSecs}s</span>
        )}
        <span className="font-mono text-xs text-neutral-400">
          {formatDistanceToNow(new Date(d.created), { addSuffix: true })}
        </span>
      </div>
    </div>
  );
}

export function VercelPanel() {
  const [data, setData] = useState<VercelDashboard | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/vercel")
      .then((r) => r.json())
      .then((d) => {
        if (d.error) setError(d.error);
        else setData(d);
      })
      .catch(() => setError("Network error"))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="max-w-6xl mx-auto px-6 py-14 border-t border-neutral-200">
      <div className="flex items-baseline gap-4 mb-10">
        <span className="font-mono text-xs text-neutral-400 uppercase tracking-widest">02.</span>
        <h2 className="text-2xl font-semibold tracking-tight">Vercel</h2>
      </div>

      {loading && <VercelSkeleton />}
      {error && (
        <div className="border border-neutral-200 p-6 font-mono text-sm text-neutral-400">
          {error}. Set VERCEL_TOKEN in your .env.local.
        </div>
      )}
      {data && (
        <>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-neutral-200 mb-10">
            <div className="bg-white">
              <StatCard label="Projects" value={data.stats.totalProjects} />
            </div>
            <div className="bg-white">
              <StatCard
                label="Successful (30d)"
                value={data.stats.successfulDeployments}
              />
            </div>
            <div className="bg-white">
              <StatCard
                label="Failed (30d)"
                value={data.stats.failedDeployments}
              />
            </div>
            <div className="bg-white">
              <StatCard
                label="Avg Build Time"
                value={data.stats.avgBuildTime > 0 ? `${data.stats.avgBuildTime}s` : "—"}
              />
            </div>
          </div>

          <Tabs defaultValue="deployments">
            <TabsList className="bg-transparent border-b border-neutral-200 rounded-none w-full justify-start gap-0 h-auto p-0 mb-8">
              {["deployments", "projects"].map((tab) => (
                <TabsTrigger
                  key={tab}
                  value={tab}
                  className="font-mono text-xs uppercase tracking-widest rounded-none border-b-2 border-transparent data-[state=active]:border-neutral-900 data-[state=active]:bg-transparent data-[state=active]:text-neutral-900 text-neutral-400 px-4 py-3 hover:text-neutral-900 transition-colors"
                >
                  {tab}
                </TabsTrigger>
              ))}
            </TabsList>

            <TabsContent value="deployments">
              <div className="divide-y divide-neutral-200 border border-neutral-200">
                {data.deployments.length === 0 && (
                  <div className="px-5 py-8 font-mono text-sm text-neutral-400 text-center">
                    No deployments found.
                  </div>
                )}
                {data.deployments.map((d) => (
                  <DeploymentRow key={d.uid} d={d} />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="projects">
              <div className="divide-y divide-neutral-200 border border-neutral-200">
                {data.projects.length === 0 && (
                  <div className="px-5 py-8 font-mono text-sm text-neutral-400 text-center">
                    No projects found.
                  </div>
                )}
                {data.projects.map((p) => {
                  const latest = p.latestDeployments[0];
                  return (
                    <div key={p.id} className="px-5 py-4 hover:bg-neutral-50 transition-colors">
                      <div className="flex items-center justify-between">
                        <div>
                          <div className="flex items-center gap-2 mb-1">
                            <span className="font-mono text-sm font-medium">{p.name}</span>
                            {p.framework && (
                              <span className="font-mono text-xs text-neutral-400 border border-neutral-200 px-1.5 py-0.5">
                                {p.framework}
                              </span>
                            )}
                          </div>
                          {p.link?.repo && (
                            <p className="font-mono text-xs text-neutral-400">{p.link.repo}</p>
                          )}
                        </div>
                        <div className="flex items-center gap-5 shrink-0">
                          {latest && <DeploymentState state={latest.state} />}
                          <span className="font-mono text-xs text-neutral-400">
                            {formatDistanceToNow(new Date(p.updatedAt), { addSuffix: true })}
                          </span>
                        </div>
                      </div>
                      {p.latestDeployments.length > 0 && (
                        <div className="mt-3 flex gap-2">
                          {p.latestDeployments.map((d) => (
                            <a
                              key={d.uid}
                              href={`https://${d.url}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className={`font-mono text-xs px-2 py-1 border flex items-center gap-1 hover:bg-neutral-50 transition-colors ${
                                d.state === "ERROR"
                                  ? "border-red-200 text-red-500"
                                  : d.state === "READY"
                                  ? "border-neutral-200 text-neutral-600"
                                  : "border-neutral-200 text-neutral-400"
                              }`}
                            >
                              {d.target ?? "preview"}
                              <ExternalLink className="w-2.5 h-2.5" />
                            </a>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </TabsContent>
          </Tabs>
        </>
      )}
    </section>
  );
}

function VercelSkeleton() {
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
        {[...Array(5)].map((_, i) => (
          <div key={i} className="px-5 py-4">
            <Skeleton className="h-4 w-48 mb-2" />
            <Skeleton className="h-3 w-72" />
          </div>
        ))}
      </div>
    </div>
  );
}
