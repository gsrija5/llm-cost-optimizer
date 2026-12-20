import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { usd } from "@/components/format";
import Results from "@/components/Results";
import { getReport } from "@/lib/reports/read";
import { siteUrl } from "@/lib/site";

type Props = { params: Promise<{ id: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) return { title: "Report not found", robots: { index: false } };
  const title = `This team could save ${usd(report.annualSavings)} a year on LLMs`;
  const description = `From ${usd(report.currentMonthly)}/month to ${usd(report.optimisedMonthly)}/month. See the model, caching and batch changes behind the estimate.`;
  return {
    metadataBase: new URL(siteUrl()),
    title,
    description,
    robots: { index: false }, // shared links should preview well, not clutter search results
    openGraph: { title, description, type: "website" },
    twitter: { card: "summary_large_image", title, description },
  };
}

export default function SharedReportPage({ params }: Props) {
  return (
    <main className="mx-auto max-w-3xl px-4 py-10 sm:py-14">
      <Suspense fallback={<p role="status">Loading report…</p>}>
        <ReportBody params={params} />
      </Suspense>
    </main>
  );
}

async function ReportBody({ params }: Props) {
  const { id } = await params;
  const report = await getReport(id);
  if (!report) notFound();
  return (
    <>
      <h1 className="text-3xl font-bold sm:text-4xl">A shared LLM cost estimate</h1>
      <p className="mt-3 mb-8 max-w-prose opacity-80">
        Models, volumes and savings only. No email or company name is part of this page.
      </p>
      <Results report={report} />
      <div className="mt-10 rounded-lg border border-gray-500/40 bg-gray-500/5 p-5">
        <h2 className="text-lg font-semibold">Run it on your own workload</h2>
        <p className="mt-1 text-sm opacity-80">Free, takes about two minutes, no login.</p>
        <Link href="/" className="mt-3 inline-block rounded bg-emerald-700 px-5 py-2 font-medium text-white hover:bg-emerald-800 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2">
          Estimate my savings
        </Link>
      </div>
    </>
  );
}
