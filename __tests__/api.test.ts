import { describe, it, expect, vi, afterEach } from "vitest";
import { GET as getProjects } from "../app/api/projects/route";
import { GET as getGithub } from "../app/api/github/route";
import { POST as postContact } from "../app/api/contact/route";

describe("Developer Portfolio CMS API Routes", () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("GET /api/projects returns portfolio projects and falls back cleanly on non-200 GitHub response", async () => {
    vi.spyOn(globalThis, "fetch").mockResolvedValueOnce(
      new Response(JSON.stringify({ message: "rate limit exceeded" }), { status: 403 })
    );

    const res = await getProjects();
    expect(res.status).toBe(200);

    const data = await res.json();
    expect(data.success).toBe(true);
    expect(data.dataSource).toBe("Local Snapshot");
    expect(Array.isArray(data.projects)).toBe(true);
    expect(data.projects.length).toBe(12);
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

  it("POST /api/contact validates required fields, rejects honeypot spam, enforces rate limits, and records valid inquiries", async () => {
    const badReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.1" },
      body: JSON.stringify({ name: "Alex", email: "invalid-email", message: "Hi" }),
    });
    const badRes = await postContact(badReq);
    expect(badRes.status).toBe(400);

    const spamReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.2" },
      body: JSON.stringify({
        name: "Bot",
        email: "bot@example.com",
        subject: "Spam",
        message: "Buy links",
        website: "https://spam.example.com",
      }),
    });
    const spamRes = await postContact(spamReq);
    expect(spamRes.status).toBe(400);

    const okReq = new Request("http://localhost:3000/api/contact", {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.3" },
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

    // Exhaust 5-per-minute limit for 198.51.100.4
    let lastStatus = 200;
    for (let i = 0; i < 6; i++) {
      const rateReq = new Request("http://localhost:3000/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json", "x-forwarded-for": "198.51.100.4" },
        body: JSON.stringify({
          name: "Alex",
          email: "alex@example.com",
          subject: "Ping",
          message: "Testing rate limit threshold.",
        }),
      });
      const r = await postContact(rateReq);
      lastStatus = r.status;
    }
    expect(lastStatus).toBe(429);
  });
});
