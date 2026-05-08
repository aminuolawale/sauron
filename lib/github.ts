import { Octokit } from "@octokit/rest";

export function getOctokit() {
  const token = process.env.GITHUB_TOKEN;
  return new Octokit({ auth: token });
}

export interface RepoSummary {
  name: string;
  full_name: string;
  description: string | null;
  language: string | null;
  stargazers_count: number;
  updated_at: string | null;
  html_url: string;
  topics: string[];
  default_branch: string;
  pushed_at: string | null;
}

export interface CommitSummary {
  sha: string;
  repo: string;
  message: string;
  author: string;
  date: string;
  url: string;
  additions: number;
  deletions: number;
}

export interface RepoStats {
  repo: string;
  additions: number;
  deletions: number;
  commits: number;
}

export interface GitHubDashboard {
  repos: RepoSummary[];
  recentCommits: CommitSummary[];
  stats: {
    totalRepos: number;
    totalStars: number;
    totalCommitsThisWeek: number;
    totalAdditions: number;
    totalDeletions: number;
    languages: Record<string, number>;
  };
  repoStats: RepoStats[];
}

export async function fetchGitHubDashboard(username: string): Promise<GitHubDashboard> {
  const octokit = getOctokit();

  const { data: reposRaw } = await octokit.repos.listForUser({
    username,
    type: "owner",
    sort: "pushed",
    per_page: 20,
  });

  const repos: RepoSummary[] = reposRaw.map((r) => ({
    name: r.name,
    full_name: r.full_name,
    description: r.description ?? null,
    language: r.language ?? null,
    stargazers_count: r.stargazers_count ?? 0,
    updated_at: r.updated_at ?? null,
    html_url: r.html_url,
    topics: r.topics ?? [],
    default_branch: r.default_branch ?? "main",
    pushed_at: r.pushed_at ?? null,
  }));

  const activeRepos = repos.slice(0, 8);

  const since = new Date();
  since.setDate(since.getDate() - 30);

  const commitResults = await Promise.allSettled(
    activeRepos.map(async (repo) => {
      const { data } = await octokit.repos.listCommits({
        owner: username,
        repo: repo.name,
        since: since.toISOString(),
        per_page: 5,
        author: username,
      });
      return { repo: repo.name, commits: data };
    })
  );

  const recentCommits: CommitSummary[] = [];
  for (const result of commitResults) {
    if (result.status === "fulfilled") {
      for (const c of result.value.commits.slice(0, 3)) {
        recentCommits.push({
          sha: c.sha.slice(0, 7),
          repo: result.value.repo,
          message: c.commit.message.split("\n")[0],
          author: c.commit.author?.name ?? username,
          date: c.commit.author?.date ?? "",
          url: c.html_url,
          additions: 0,
          deletions: 0,
        });
      }
    }
  }

  recentCommits.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());

  const statsResults = await Promise.allSettled(
    activeRepos.slice(0, 5).map(async (repo) => {
      const { data } = await octokit.repos.getContributorsStats({
        owner: username,
        repo: repo.name,
      });
      const contributor = Array.isArray(data)
        ? data.find((c) => c.author?.login === username)
        : null;
      const weeklyStats = contributor?.weeks?.slice(-4) ?? [];
      return {
        repo: repo.name,
        additions: weeklyStats.reduce((s, w) => s + (w.a ?? 0), 0),
        deletions: weeklyStats.reduce((s, w) => s + (w.d ?? 0), 0),
        commits: weeklyStats.reduce((s, w) => s + (w.c ?? 0), 0),
      };
    })
  );

  const repoStats: RepoStats[] = statsResults
    .filter((r) => r.status === "fulfilled")
    .map((r) => (r as PromiseFulfilledResult<RepoStats>).value);

  const languages: Record<string, number> = {};
  for (const r of repos) {
    if (r.language) {
      languages[r.language] = (languages[r.language] ?? 0) + 1;
    }
  }

  return {
    repos,
    recentCommits: recentCommits.slice(0, 20),
    stats: {
      totalRepos: repos.length,
      totalStars: repos.reduce((s, r) => s + r.stargazers_count, 0),
      totalCommitsThisWeek: repoStats.reduce((s, r) => s + r.commits, 0),
      totalAdditions: repoStats.reduce((s, r) => s + r.additions, 0),
      totalDeletions: repoStats.reduce((s, r) => s + r.deletions, 0),
      languages,
    },
    repoStats,
  };
}
