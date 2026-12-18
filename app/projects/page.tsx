import React from "react";
import type { Metadata } from "next";
import { ProjectsDirectory } from "@/components/ProjectsDirectory";
import { getEnrichedProjects } from "@/lib/projects-server";

export const revalidate = 60;

export const metadata: Metadata = {
  title: "Projects Directory",
  description:
    "Explore 12 standalone full-stack, AI, and real-time web applications with live GitHub repository telemetry.",
  alternates: {
    canonical: "/projects",
  },
};

export default async function ProjectsPage() {
  const { projects, dataSource, lastSyncedAt } = await getEnrichedProjects();
  const isLiveSync = dataSource.includes("GitHub");

  return (
    <ProjectsDirectory
      initialProjects={projects}
      initialIsLiveSync={isLiveSync}
      initialSyncedAt={lastSyncedAt}
    />
  );
}
