const DEFAULT_ORIGINS = [
  "https://zoommmyyy.onrender.com",
  "http://localhost:5173",
];

// CLIENT_URL accepts one origin or a comma separated list.
const fromEnv = (process.env.CLIENT_URL || "")
  .split(",")
  .map((origin) => origin.trim().replace(/\/+$/, ""))
  .filter(Boolean);

export const allowedOrigins = fromEnv.length > 0 ? fromEnv : DEFAULT_ORIGINS;
