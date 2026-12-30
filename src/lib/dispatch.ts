/**
 * PART 2 - implement this.
 *
 * Return the UK calendar date ("YYYY-MM-DD") on which an order that our
 * prescriber approved at `approvedAt` will be dispatched by the pharmacy.
 *
 * Rules:
 *  - The pharmacy dispatches Monday to Friday only.
 *  - Orders approved BEFORE 12:00 (midday) UK time on a dispatch day go out
 *    the same day. At 12:00 or later, they go out on the next dispatch day.
 *  - `closures` lists extra closed dates ("YYYY-MM-DD", UK dates), e.g. bank
 *    holidays and Christmas. A closed date is never a dispatch day.
 *  - "UK time" means Europe/London, so remember GMT in winter and BST
 *    (GMT+1) in summer. The server itself runs in UTC.
 *
 * You may not add new npm dependencies for this part.
 */
export function nextDispatchDate(
  approvedAt: Date,
  closures: string[] = [],
): string {
  // Extract the approval date and hour in UK local time
  const parts = new Intl.DateTimeFormat("en-GB", {
    timeZone: "Europe/London",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    hourCycle: "h23",
  }).formatToParts(approvedAt);

  const year = parts.find((part) => part.type === "year")?.value;
  const month = parts.find((part) => part.type === "month")?.value;
  const day = parts.find((part) => part.type === "day")?.value;
  const hour = parts.find((part) => part.type === "hour")?.value;

  if (!year || !month || !day || hour === undefined) {
    throw new Error("Unable to determine UK approval date");
  }

  // Use UTC to advance calendar dates without daylight saving issues
  const date = new Date(`${year}-${month}-${day}T00:00:00Z`);

  if (Number(hour) >= 12) {
    date.setUTCDate(date.getUTCDate() + 1);
  }

  // Skip weekends and pharmacy closure dates
  while (true) {
    const dateString = date.toISOString().slice(0, 10);
    const weekday = date.getUTCDay();

    if (weekday !== 0 && weekday !== 6 && !closures.includes(dateString)) {
      return dateString;
    }

    date.setUTCDate(date.getUTCDate() + 1);
  }
}
