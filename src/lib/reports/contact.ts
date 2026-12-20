import { z } from "zod";

export const SPEND_BANDS = ["under_1k", "1k_10k", "10k_50k", "over_50k", "not_sure"] as const;
export type SpendBand = (typeof SPEND_BANDS)[number];
export const SPEND_BAND_LABELS: Record<SpendBand, string> = {
  under_1k: "Under $1,000 a month",
  "1k_10k": "$1,000 to $10,000",
  "10k_50k": "$10,000 to $50,000",
  over_50k: "Over $50,000",
  not_sure: "Not sure",
};

const optionalText = z
  .string()
  .trim()
  .max(80)
  .optional()
  .transform((v) => (v ? v : undefined));

/** What the save form may send besides the workload lines. Everything is bounded. */
export const ContactSchema = z.object({
  email: z.string().trim().toLowerCase().max(254).pipe(z.email()).optional().or(z.literal("").transform(() => undefined)),
  company: optionalText,
  role: optionalText,
  spendBand: z.enum(SPEND_BANDS).optional(),
  wantsCall: z.boolean().optional().default(false),
  priceAlert: z.boolean().optional().default(false),
  /** Honeypot: real people never see this field, bots fill it in. */
  website: z.string().max(200).optional().default(""),
});
export type Contact = z.infer<typeof ContactSchema>;
