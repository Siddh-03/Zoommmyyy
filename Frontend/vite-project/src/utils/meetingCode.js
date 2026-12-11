// Accepts a bare code or a full invite link and returns the code.
export const normalizeMeetingCode = (input) => {
  const value = String(input ?? "").trim();
  const fromLink = value.match(/\/meet\/([^/?#\s]+)/);
  if (fromLink) {
    try {
      return decodeURIComponent(fromLink[1]);
    } catch {
      return fromLink[1];
    }
  }
  return value.replace(/\s+/g, "-");
};

export const meetingPath = (code) => `/meet/${encodeURIComponent(code)}`;

const ALPHABET = "abcdefghijkmnpqrstuvwxyz23456789";

// Readable random room code, for example "kfm-x7qd-p2n".
export const generateMeetingCode = () => {
  const values = new Uint32Array(10);
  crypto.getRandomValues(values);
  const chars = Array.from(values, (value) => ALPHABET[value % ALPHABET.length]);
  return `${chars.slice(0, 3).join("")}-${chars.slice(3, 7).join("")}-${chars
    .slice(7)
    .join("")}`;
};
