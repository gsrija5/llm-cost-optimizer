import { randomBytes } from "node:crypto";

export const REPORT_ID_PATTERN = /^[A-Za-z0-9_-]{8,32}$/;

/** 9 random bytes = 12 URL-safe characters (72 bits): unguessable, short enough to share. */
export function newReportId(): string {
  return randomBytes(9).toString("base64url");
}
