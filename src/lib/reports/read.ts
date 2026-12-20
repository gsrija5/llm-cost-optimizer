import { cacheLife } from "next/cache";
import type { WorkloadReport } from "../engine";
import { fetchReport } from "./store";

/** Reports never change after they are created, so a cached read is always correct. */
export async function getReport(id: string): Promise<WorkloadReport | null> {
  "use cache";
  cacheLife("hours");
  return fetchReport(id);
}
