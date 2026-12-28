const relative = new Intl.RelativeTimeFormat("en", { numeric: "auto" });

/** "Dec 28, 11:14", with the year if it is another one. */
export function formatTime(iso: string): string {
  const date = new Date(iso);
  return date.toLocaleString("en-US", {
    year: date.getFullYear() === new Date().getFullYear() ? undefined : "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  });
}

/** "5 minutes ago" or "yesterday". Older than a week: the date. */
export function timeAgo(iso: string): string {
  const minutes = Math.floor((Date.now() - new Date(iso).getTime()) / 60_000);
  if (minutes < 1) return "Just now";
  if (minutes < 60) return relative.format(-minutes, "minute");
  if (minutes < 24 * 60) return relative.format(-Math.floor(minutes / 60), "hour");
  if (minutes < 7 * 24 * 60) return relative.format(-Math.floor(minutes / (24 * 60)), "day");
  return formatTime(iso);
}
