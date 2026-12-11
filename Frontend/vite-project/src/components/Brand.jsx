import { Link } from "react-router-dom";
import Box from "@mui/material/Box";

export function BrandMark({ size = 32 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 32 32"
      aria-hidden="true"
      focusable="false"
    >
      <rect width="32" height="32" rx="9" fill="#FFA23F" />
      <rect x="7.5" y="12" width="4" height="8" rx="2" fill="#1B1203" />
      <rect x="14" y="8" width="4" height="16" rx="2" fill="#1B1203" />
      <rect x="20.5" y="11" width="4" height="10" rx="2" fill="#1B1203" />
    </svg>
  );
}

export default function Brand({ to = "/", size = 32, hideName = false }) {
  return (
    <Box
      component={Link}
      to={to}
      aria-label="Zoommmyyy home"
      sx={{
        display: "inline-flex",
        alignItems: "center",
        gap: 1.25,
        color: "text.primary",
        textDecoration: "none",
        borderRadius: "8px",
        flexShrink: 0,
      }}
    >
      <BrandMark size={size} />
      {!hideName && (
        <Box
          component="span"
          sx={{
            fontWeight: 800,
            fontSize: "1.2rem",
            letterSpacing: "-0.03em",
          }}
        >
          Zoommmyyy
        </Box>
      )}
    </Box>
  );
}
