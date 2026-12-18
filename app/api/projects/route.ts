import { NextResponse } from "next/server";
import { getEnrichedProjects } from "@/lib/projects-server";

export const revalidate = 60; // Cache for 60 seconds

export async function GET() {
  const result = await getEnrichedProjects();
  return NextResponse.json(result);
}
