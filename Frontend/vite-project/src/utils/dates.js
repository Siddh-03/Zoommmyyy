const dateFormat = new Intl.DateTimeFormat(undefined, {
  weekday: "short",
  day: "numeric",
  month: "short",
  year: "numeric",
});

const timeFormat = new Intl.DateTimeFormat(undefined, {
  hour: "numeric",
  minute: "2-digit",
});

// "Thu, 10 Dec 2026 · 4:00 PM" in the visitor's locale.
export const formatWhen = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "Unknown date";
  return `${dateFormat.format(date)} · ${timeFormat.format(date)}`;
};
