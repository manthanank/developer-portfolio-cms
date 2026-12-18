import React from "react";
import { HomeShowcase } from "@/components/HomeShowcase";
import { getEnrichedProjects } from "@/lib/projects-server";

export const revalidate = 60;

export default async function HomePage() {
  const { projects, dataSource } = await getEnrichedProjects();
  const isLiveSync = dataSource.includes("GitHub");

  return (
    <HomeShowcase
      initialProjects={projects}
      initialIsLiveSync={isLiveSync}
    />
  );
}
