// Put this file at src/app/api/og/[id]/route.tsx (folders: api, og, then a folder named [id])
// Draws the preview image (1200x630) that shows when a report link is shared.
// It shows only the savings headline. Nothing private.

import { ImageResponse } from "next/og";
import { headline } from "@/lib/report";
import { fetchReport } from "@/lib/supabase";

export async function GET(_req: Request, ctx: { params: Promise<{ id: string }> }) {
  const { id } = await ctx.params;
  const report = await fetchReport(id);
  const h = report
    ? headline(report.summary)
    : {
        title: "What do your AI APIs really cost?",
        detail: "Describe your usage in plain English and see how much you could save.",
      };

  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          background: "#0f172a",
          color: "#ffffff",
          padding: 72,
        }}
      >
        <div style={{ display: "flex", fontSize: 34, color: "#94a3b8" }}>LLM Cost Optimizer</div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ display: "flex", fontSize: 84, fontWeight: 700, lineHeight: 1.1, color: "#4ade80" }}>
            {h.title}
          </div>
          <div style={{ display: "flex", fontSize: 38, marginTop: 28, color: "#e2e8f0" }}>{h.detail}</div>
        </div>
        <div style={{ display: "flex", fontSize: 28, color: "#94a3b8" }}>
          Official list prices. Plain math. No AI in the calculation.
        </div>
      </div>
    ),
    { width: 1200, height: 630 },
  );
}