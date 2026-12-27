// Put this file at src/app/report/[id]/page.tsx (folders: report, then a folder named [id])
// The public page that opens from a shared link.

import { cache, Suspense } from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import Results from "@/components/Results";
import { analyseWorkload, analyseWorkloadWithinProvider } from "@/lib/engine";
import { MODELS } from "@/lib/prices";
import { headline } from "@/lib/report";
import { siteUrl } from "@/lib/site";
import { fetchReport } from "@/lib/supabase";
import { TIERS } from "@/lib/tiers";

// cache() makes the page and the metadata share one database read.
const getReport = cache(fetchReport);

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) return { title: "Report not found", robots: { index: false, follow: false } };

  const h = headline(report.summary);
  const base = siteUrl();
  const title = `${h.title} | LLM Cost Optimizer`;
  const image = `${base}/api/og/${id}`;
  return {
    title,
    description: h.detail,
    robots: { index: false, follow: false },
    openGraph: {
      title,
      description: h.detail,
      type: "website",
      url: `${base}/report/${id}`,
      images: [{ url: image, width: 1200, height: 630, alt: h.title }],
    },
    twitter: { card: "summary_large_image", title, description: h.detail, images: [image] },
  };
}

async function ReportContent({ params }: Props) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();

  const analysis = analyseWorkloadWithinProvider(report.lines, MODELS, TIERS);
  const crossProvider = analyseWorkload(report.lines, MODELS, TIERS);
  const date = new Date(report.createdAt).toLocaleDateString("en-US", {
    year: "numeric",
    month: "long",
    day: "numeric",
    timeZone: "UTC",
  });

  return (
    <>
      <header className="mb-8">
        <p className="text-sm text-gray-600">Shared savings report · {date}</p>
        <h1 className="mt-1 text-3xl font-bold">{headline(report.summary).title}</h1>
        <p className="mt-2 max-w-2xl text-gray-600">
          This report shows usage numbers and the savings found by the LLM Cost Optimizer. No email address or
          company name is stored with it.
        </p>
      </header>
      <Results analysis={analysis} crossProvider={crossProvider} />
      <div className="mt-8 rounded-xl border border-gray-200 bg-white p-4 shadow-sm">
        <p className="text-sm text-gray-700">Want numbers for your own usage?</p>
        <Link
          href="/"
          className="mt-3 inline-block rounded-lg bg-blue-700 px-4 py-2 text-sm font-medium text-white hover:bg-blue-800"
        >
          Calculate your own savings
        </Link>
      </div>
    </>
  );
}

export default function ReportPage({ params }: Props) {
  return (
    <main className="min-h-screen bg-gray-50 text-gray-900">
      <div className="mx-auto max-w-5xl px-4 py-8">
        <Suspense fallback={<p className="text-sm text-gray-600">Loading report...</p>}>
          <ReportContent params={params} />
        </Suspense>
      </div>
    </main>
  );
}