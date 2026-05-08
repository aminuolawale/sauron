const VERCEL_API = "https://api.vercel.com";

function vercelHeaders() {
  return {
    Authorization: `Bearer ${process.env.VERCEL_TOKEN}`,
    "Content-Type": "application/json",
  };
}

export interface VercelProject {
  id: string;
  name: string;
  framework: string | null;
  latestDeployments: VercelDeployment[];
  link?: { type: string; repo?: string };
  updatedAt: number;
}

export interface VercelDeployment {
  uid: string;
  name: string;
  url: string;
  state: string;
  created: number;
  ready: number | null;
  source: string | null;
  target: string | null;
  errorMessage: string | null;
  meta?: Record<string, string>;
}

export interface VercelDashboard {
  projects: VercelProject[];
  deployments: VercelDeployment[];
  stats: {
    totalProjects: number;
    successfulDeployments: number;
    failedDeployments: number;
    avgBuildTime: number;
  };
}

export async function fetchVercelDashboard(): Promise<VercelDashboard> {
  const teamId = process.env.VERCEL_TEAM_ID;
  const params = teamId ? `?teamId=${teamId}&limit=20` : "?limit=20";

  const projectsRes = await fetch(`${VERCEL_API}/v9/projects${params}`, {
    headers: vercelHeaders(),
    next: { revalidate: 60 },
  });

  if (!projectsRes.ok) {
    throw new Error(`Vercel projects API error: ${projectsRes.status}`);
  }

  const projectsData = await projectsRes.json();
  const rawProjects = projectsData.projects ?? [];

  const deploymentsRes = await fetch(
    `${VERCEL_API}/v6/deployments${params}&limit=30`,
    {
      headers: vercelHeaders(),
      next: { revalidate: 60 },
    }
  );

  if (!deploymentsRes.ok) {
    throw new Error(`Vercel deployments API error: ${deploymentsRes.status}`);
  }

  const deploymentsData = await deploymentsRes.json();
  const rawDeployments: VercelDeployment[] = (deploymentsData.deployments ?? []).map(
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    (d: any) => ({
      uid: d.uid,
      name: d.name,
      url: d.url,
      state: d.state,
      created: d.created,
      ready: d.ready ?? null,
      source: d.source ?? null,
      target: d.target ?? null,
      errorMessage: d.errorMessage ?? null,
      meta: d.meta ?? {},
    })
  );

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const projects: VercelProject[] = rawProjects.map((p: any) => ({
    id: p.id,
    name: p.name,
    framework: p.framework ?? null,
    latestDeployments: rawDeployments.filter((d) => d.name === p.name).slice(0, 3),
    link: p.link,
    updatedAt: p.updatedAt,
  }));

  const successful = rawDeployments.filter((d) => d.state === "READY").length;
  const failed = rawDeployments.filter((d) => d.state === "ERROR").length;

  const buildTimes = rawDeployments
    .filter((d) => d.state === "READY" && d.ready)
    .map((d) => (d.ready! - d.created) / 1000);

  const avgBuildTime =
    buildTimes.length > 0
      ? Math.round(buildTimes.reduce((a, b) => a + b, 0) / buildTimes.length)
      : 0;

  return {
    projects,
    deployments: rawDeployments,
    stats: {
      totalProjects: projects.length,
      successfulDeployments: successful,
      failedDeployments: failed,
      avgBuildTime,
    },
  };
}
