const MIN = 60_000;
const DAY = 86_400_000;

export const fmt = {
  ms(value: number | null | undefined) {
    if (value == null) return "—";
    if (value >= 1000) return (value / 1000).toFixed(value >= 10000 ? 1 : 2) + " s";
    return Math.round(value) + " ms";
  },
  int(value: number) {
    return Number(value || 0).toLocaleString("en-US");
  },
  pct(value: number) {
    return Number(value).toFixed(value > 99 ? 2 : 1) + "%";
  },
  ago(isoDate: string | Date) {
    const diff = Date.now() - new Date(isoDate).getTime();
    if (diff < 45_000) return "just now";
    const m = Math.floor(diff / MIN);
    if (m < 60) return m + "m ago";
    const h = Math.floor(m / 60);
    if (h < 24) return h + "h ago";
    const d = Math.floor(h / 24);
    if (d < 30) return d + "d ago";
    return new Date(isoDate).toLocaleDateString("en-US", { month: "short", day: "numeric" });
  },
  since(isoDate: string | Date) {
    const diff = Date.now() - new Date(isoDate).getTime();
    const m = Math.max(1, Math.floor(diff / MIN));
    if (m < 60) return m + "m";
    const h = Math.floor(m / 60);
    if (h < 24) return h + "h " + (m % 60) + "m";
    return Math.floor(h / 24) + "d " + (h % 24) + "h";
  },
  duration(min: number | null) {
    if (min == null) return "—";
    if (min < 60) return min + " min";
    const h = Math.floor(min / 60);
    if (h < 24) return h + "h " + (min % 60) + "m";
    return Math.floor(h / 24) + "d " + (h % 24) + "h";
  },
  date(isoDate: string | Date, withTime = false) {
    return new Date(isoDate).toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      ...(withTime ? { hour: "numeric", minute: "2-digit" } : {})
    });
  },
  time(isoDate: string | Date) {
    return new Date(isoDate).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      hour12: false
    });
  },
  clock(minAgo: number) {
    const s = Math.round(minAgo * 60);
    if (s < 60) return s + "s ago";
    return Math.round(s / 60) + "m ago";
  },
  interval(seconds: number) {
    return seconds < 60 ? seconds + "s" : seconds / 60 + " min";
  }
};

export function initials(name: string) {
  return (name || "S P")
    .split(/\s+/)
    .map((part) => part[0])
    .slice(0, 2)
    .join("")
    .toUpperCase();
}

export function relativeDayGroup(isoDate: string) {
  const date = new Date(isoDate);
  const today = new Date();
  const yesterday = new Date(Date.now() - DAY);
  const same = (a: Date, b: Date) => a.toDateString() === b.toDateString();
  if (same(date, today)) return "Today";
  if (same(date, yesterday)) return "Yesterday";
  return date.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric"
  });
}
