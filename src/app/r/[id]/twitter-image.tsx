import { ImageResponse } from "next/og";
import { OgCard } from "@/lib/og";
import { getReport } from "@/lib/reports/read";

export const alt = "Estimated LLM cost savings";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const report = await getReport(id);
  return new ImageResponse(
    report ? (
      <OgCard annual={report.annualSavings} current={report.currentMonthly} optimised={report.optimisedMonthly} />
    ) : (
      <OgCard />
    ),
    size,
  );
}
