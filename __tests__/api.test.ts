import { describe, it, expect } from "vitest";
import { GET as getProjects } from "../app/api/projects/route";
import { GET as getGithub } from "../app/api/github/route";
import { POST as postContact } from "../app/api/contact/route";

describe("Developer Portfolio CMS API Routes", () => {
  it("GET /api/projects returns portfolio projects", async () => {
    const res = await getProjects();
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(Array.isArray(data.projects)).toBe(true);
  });

  it("GET /api/github returns profile and repos fallback data", async () => {
    const res = await getGithub();
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data).toHaveProperty("profile");
    expect(data).toHaveProperty("repos");
    expect(Array.isArray(data.repos)).toBe(true);
    expect(data.repos.length).toBeGreaterThan(0);
  });

  it("POST /api/contact validates required fields and records valid inquiries", async () => {
    const badReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name: "Alex", email: "invalid-email", message: "Hi" }),
    });
    const badRes = await postContact(badReq);
    expect(badRes.status).toBe(400);

    const okReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Alex",
        email: "alex@example.com",
        subject: "Collaboration",
        message: "Interested in discussing distributed systems architecture.",
      }),
    });
    const okRes = await postContact(okReq);
    expect(okRes.status).toBe(200);
    const okData = await okRes.json();
    expect(okData.success).toBe(true);
    expect(okData).toHaveProperty("id");
  });
});
