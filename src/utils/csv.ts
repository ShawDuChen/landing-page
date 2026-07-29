import type { Lead } from "../generated/prisma/client.js";

/** CSV column order as required by Req 13.4 */
const HEADERS = [
  "id",
  "name",
  "email",
  "phone",
  "utmSource",
  "utmMedium",
  "utmCampaign",
  "createdAt",
] as const;

/**
 * Escape a single CSV field value.
 * - null / undefined → empty string
 * - Values containing commas, double-quotes, or newlines are wrapped in double-quotes.
 * - Internal double-quotes are doubled ("").
 */
function escapeField(value: string | number | Date | null | undefined): string {
  if (value === null || value === undefined) return "";

  const str =
    value instanceof Date ? value.toISOString() : String(value);

  // Wrap in quotes if the value contains a comma, double-quote, or newline
  if (str.includes(",") || str.includes('"') || str.includes("\n")) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

/**
 * Serialise an array of Lead records to a CSV string.
 *
 * - First row is the header: id,name,email,phone,utmSource,utmMedium,utmCampaign,createdAt
 * - Dates are formatted as ISO 8601 UTC via `.toISOString()`
 * - Null/undefined values output as empty string
 * - String values containing commas or double-quotes are wrapped/escaped
 * - If leads array is empty, returns only the header row
 *
 * Req 13.3, 13.4
 */
export function leadsToCSV(leads: Lead[]): string {
  const rows: string[] = [HEADERS.join(",")];

  for (const lead of leads) {
    const row = [
      escapeField(lead.id),
      escapeField(lead.name),
      escapeField(lead.email),
      escapeField(lead.phone),
      escapeField(lead.utmSource),
      escapeField(lead.utmMedium),
      escapeField(lead.utmCampaign),
      escapeField(lead.createdAt),
    ].join(",");
    rows.push(row);
  }

  return rows.join("\n");
}
