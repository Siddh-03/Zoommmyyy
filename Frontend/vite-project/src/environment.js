const PRODUCTION_SERVER = "https://zoommmyyy-backend.onrender.com";

const clean = (url) => url.trim().replace(/\/+$/, "");

// REST API base. Set VITE_API_URL (for example http://localhost:3000) to
// point the app at a local backend.
export const SERVER_URL = clean(
  import.meta.env.VITE_API_URL || PRODUCTION_SERVER
);

// Socket.IO server. Same host as the API unless VITE_SOCKET_URL is set.
export const SOCKET_URL = clean(import.meta.env.VITE_SOCKET_URL || SERVER_URL);
