import { PROJECTS, Project } from "@/lib/projects-data";

interface GitHubRepoSummary {
  name: string;
  stargazers_count: number;
  forks_count: number;
  pushed_at: string;
  open_issues_count: number;
  language: string | null;
}

export interface EnrichedProjectsResult {
  success: true;
  lastSyncedAt: string;
  liveRepoCount: number;
  dataSource: "GitHub REST API v3 (Live)" | "Local Snapshot";
  projects: Project[];
}

/** Enrich static projects with live GitHub metadata, preserving local snapshot on failure. */
export async function getEnrichedProjects(): Promise<EnrichedProjectsResult> {
  const username = process.env.NEXT_PUBLIC_GITHUB_USERNAME || "manthanank";
  const token = process.env.GITHUB_TOKEN;

  const headers: Record<string, string> = {
    Accept: "application/vnd.github.v3+json",
    "User-Agent": "Developer-Portfolio-CMS",
  };

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  try {
    const res = await fetch(
      `https://api.github.com/users/${username}/repos?sort=pushed&per_page=50`,
      {
        headers,
        signal: AbortSignal.timeout(5000),
        next: { revalidate: 60 },
      }
    );

    if (!res.ok) {
      console.warn(`GitHub repos API returned ${res.status}. Serving local project snapshot.`);
      return {
        success: true,
        lastSyncedAt: new Date().toISOString(),
        liveRepoCount: 0,
        dataSource: "Local Snapshot",
        projects: PROJECTS,
      };
    }

    const liveRepos = await res.json();
    if (!Array.isArray(liveRepos)) {
      return {
        success: true,
        lastSyncedAt: new Date().toISOString(),
        liveRepoCount: 0,
        dataSource: "Local Snapshot",
        projects: PROJECTS,
      };
    }

    const enrichedProjects = PROJECTS.map((p) => {
      const match = liveRepos.find(
        (r: GitHubRepoSummary) =>
          r.name.toLowerCase() === p.id.toLowerCase() ||
          r.name.toLowerCase() === p.slug.toLowerCase() ||
          (p.githubRepo && p.githubRepo.toLowerCase().endsWith(`/${r.name.toLowerCase()}`))
      );

      if (match) {
        return {
          ...p,
          liveStars: match.stargazers_count,
          liveForks: match.forks_count,
          lastPushedAt: match.pushed_at,
          openIssues: match.open_issues_count,
          isLiveSynced: true,
        };
      }
      return {
        ...p,
        isLiveSynced: false,
      };
    });

    return {
      success: true,
      lastSyncedAt: new Date().toISOString(),
      liveRepoCount: liveRepos.length,
      dataSource: "GitHub REST API v3 (Live)",
      projects: enrichedProjects,
    };
  } catch (error) {
    console.error("Failed to sync live GitHub data for projects:", error);
    return {
      success: true,
      lastSyncedAt: new Date().toISOString(),
      liveRepoCount: 0,
      dataSource: "Local Snapshot",
      projects: PROJECTS,
    };
  }
}
