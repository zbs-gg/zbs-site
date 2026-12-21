import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "ZBS GG: local-first memory for AI agents";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function OG() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background:
            "radial-gradient(circle at 30% 40%, rgba(125,249,255,0.09), transparent 55%), #050505",
          color: "#f5f5f5",
          padding: "72px",
          fontFamily:
            "ui-monospace, 'SF Mono', 'JetBrains Mono', Menlo, monospace",
        }}
      >
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-start",
            fontSize: 22,
            letterSpacing: 4,
            color: "rgba(245,245,245,0.55)",
            textTransform: "uppercase",
          }}
        >
          <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
            <span style={{ color: "rgba(245,245,245,0.4)", fontSize: 14, letterSpacing: 6 }}>
              ZBS GG LLC
            </span>
            <span style={{ color: "#f5f5f5", letterSpacing: 8, fontWeight: 500, fontSize: 28 }}>
              ZBS GG
            </span>
          </div>
          <div style={{ fontSize: 16, color: "rgba(245,245,245,0.4)", letterSpacing: 4 }}>
            zbs.gg
          </div>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          <div style={{ fontSize: 88, lineHeight: 1.06, letterSpacing: -2 }}>
            Local-first memory
          </div>
          <div
            style={{
              fontSize: 88,
              lineHeight: 1.06,
              letterSpacing: -2,
              color: "rgba(245,245,245,0.55)",
            }}
          >
            for AI agents.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "flex-end",
            fontSize: 18,
            color: "rgba(245,245,245,0.55)",
            letterSpacing: 2,
            paddingTop: 24,
            borderTop: "1px solid rgba(245,245,245,0.12)",
          }}
        >
          <span>Pulse / ZBS Eye / ZBS Researcher / Benchmarks</span>
          <span style={{ color: "rgba(245,245,245,0.4)" }}>
            zbs.gg / Delaware, USA
          </span>
        </div>
      </div>
    ),
    { ...size },
  );
}
