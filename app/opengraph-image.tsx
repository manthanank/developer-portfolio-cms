import { ImageResponse } from "next/og";

export const alt = "Manthan Ank — Full-Stack Engineer & SaaS Architect";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px",
          background: "linear-gradient(135deg, #020617 0%, #0f172a 55%, #1e1b4b 100%)",
          color: "#f8fafc",
          fontFamily: "sans-serif",
        }}
      >
        <div style={{ display: "flex", alignItems: "center", gap: "16px" }}>
          <div
            style={{
              width: "52px",
              height: "52px",
              borderRadius: "14px",
              background: "linear-gradient(135deg, #6366f1, #9333ea)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              fontSize: "24px",
              fontWeight: 800,
              color: "#ffffff",
            }}
          >
            &lt;/&gt;
          </div>
          <span style={{ fontSize: "24px", fontWeight: 700, color: "#a5b4fc" }}>
            Manthan Ank Portfolio CMS
          </span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: "20px" }}>
          <div style={{ fontSize: "60px", fontWeight: 800, lineHeight: 1.1 }}>
            Full-Stack Engineer &amp; SaaS Architect
          </div>
          <div style={{ fontSize: "28px", color: "#94a3b8", lineHeight: 1.4 }}>
            Next.js 15 • TypeScript • PostgreSQL • Stripe • Real-Time Systems • Gemini &amp; RAG AI
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            fontSize: "20px",
            color: "#818cf8",
          }}
        >
          <span>12 Production Web &amp; AI Projects</span>
          <span>manthanank.dev • github.com/manthanank</span>
        </div>
      </div>
    ),
    size
  );
}
