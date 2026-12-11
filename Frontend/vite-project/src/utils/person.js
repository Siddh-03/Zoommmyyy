// "Ada Lovelace" -> "AL", "bob" -> "B"
export const initialsOf = (name) => {
  const parts = String(name ?? "")
    .trim()
    .split(/\s+/)
    .filter(Boolean);
  if (parts.length === 0) return "?";
  const first = Array.from(parts[0])[0] ?? "";
  const last = parts.length > 1 ? Array.from(parts[parts.length - 1])[0] : "";
  return (first + last).toUpperCase();
};

// Stable, muted background colour per name so avatars are easy to tell apart.
export const avatarColor = (name) => {
  const text = String(name ?? "");
  let hash = 0;
  for (let i = 0; i < text.length; i += 1) {
    hash = (hash * 31 + text.charCodeAt(i)) % 360;
  }
  return `hsl(${hash} 42% 34%)`;
};

export const firstNameOf = (name) =>
  String(name ?? "")
    .trim()
    .split(/\s+/)[0] || "";
