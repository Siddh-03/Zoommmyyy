import Badge from "@mui/material/Badge";
import IconButton from "@mui/material/IconButton";
import Tooltip from "@mui/material/Tooltip";

const VARIANTS = {
  // Neutral: the thing is on, or the button is a plain action.
  default: {
    bg: "#23283B",
    hover: "#2F3551",
    color: "#ECEDF3",
    border: "transparent",
  },
  // Microphone or camera is off.
  off: {
    bg: "rgba(242, 84, 91, 0.16)",
    hover: "rgba(242, 84, 91, 0.28)",
    color: "#FF9A9E",
    border: "rgba(242, 84, 91, 0.5)",
  },
  // A mode is engaged: presenting, panel open.
  active: {
    bg: "#FFA23F",
    hover: "#FFB564",
    color: "#1B1203",
    border: "transparent",
  },
  danger: {
    bg: "#E5484D",
    hover: "#F16166",
    color: "#FFFFFF",
    border: "transparent",
  },
};

// Round call control with a tooltip, a clear state colour and a11y labels.
export default function ControlButton({
  label,
  onClick,
  children,
  variant = "default",
  pressed,
  disabled = false,
  wide = false,
  badge = 0,
  size = 48,
  shortcut = "",
}) {
  const colors = VARIANTS[variant] || VARIANTS.default;

  const button = (
    <IconButton
      aria-label={label}
      aria-pressed={pressed}
      onClick={onClick}
      disabled={disabled}
      sx={{
        width: wide ? size + 20 : size,
        height: size,
        borderRadius: 999,
        border: `1px solid ${colors.border}`,
        bgcolor: colors.bg,
        color: colors.color,
        transition: "background-color 120ms ease, transform 120ms ease",
        "&:hover": { bgcolor: colors.hover },
        "&:active": { transform: "scale(0.96)" },
        "&.Mui-disabled": {
          bgcolor: colors.bg,
          color: colors.color,
          opacity: 0.4,
        },
      }}
    >
      {children}
    </IconButton>
  );

  return (
    <Tooltip title={shortcut ? `${label} (${shortcut})` : label}>
      <span style={{ display: "inline-flex" }}>
        {badge > 0 ? (
          <Badge
            badgeContent={badge}
            max={99}
            color="primary"
            overlap="circular"
          >
            {button}
          </Badge>
        ) : (
          button
        )}
      </span>
    </Tooltip>
  );
}
